import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch active organization membership only
    const activeMembership = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      include: {
        organization: {
          include: { members: { include: { user: true } } },
        },
      },
    });
    
    console.log('Active membership found:', !!activeMembership);
    if (activeMembership) {
      console.log('Organization:', activeMembership.organization.name);
      console.log('User role:', activeMembership.role);
    }

    // Fetch pending invitations
    const pendingInvites = await prisma.organizationMember.findMany({
      where: {
        userId: session.user.id,
        status: "PENDING",
      },
      include: {
        organization: true,
        user: true,
      },
    });

    // Fetch pending call delete requests for this org (if admin/owner)
    let pendingDeleteRequests: any[] = [];
    if (activeMembership && ['ADMIN', 'OWNER'].includes(activeMembership.role)) {
      // Get all call IDs for the org
      const orgCallIds = await prisma.call.findMany({
        where: { organizationId: activeMembership.organizationId },
        select: { id: true },
      });
      const callIds = orgCallIds.map((c: { id: string }) => c.id);
      pendingDeleteRequests = await prisma.callDeleteRequest.findMany({
        where: {
          status: 'PENDING',
          callId: { in: callIds },
        },
        include: {
          call: true,
          user: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json({
      organization: activeMembership ? {
        ...activeMembership.organization,
        members: activeMembership.organization.members,
      } : null,
      pendingInvites,
      pendingDeleteRequests,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
} 