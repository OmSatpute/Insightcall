import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { organizationId, memberId } = await req.json();
  if (!organizationId || !memberId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // Allow self-removal regardless of role
  if (memberId !== session.user.id) {
    // Check if current user is admin/owner when removing others
    const currentUserMembership = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: session.user.id,
          organizationId,
        },
      },
    });
    if (!currentUserMembership || (currentUserMembership.role !== "OWNER" && currentUserMembership.role !== "ADMIN")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
  }

  // Don't allow removing the owner
  const member = await prisma.organizationMember.findUnique({ where: { id: memberId } });
  if (!member || member.role === "OWNER") {
    return NextResponse.json({ error: "Cannot remove owner or member not found" }, { status: 400 });
  }

  await prisma.organizationMember.delete({ where: { id: memberId } });
  return NextResponse.json({ success: true });
} 