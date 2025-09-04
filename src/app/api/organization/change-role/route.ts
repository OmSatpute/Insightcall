import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { organizationId, memberId, newRole } = await req.json();
  if (!organizationId || !memberId || !newRole) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // Check if current user is admin/owner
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

  // Don't allow changing own role or owner's role
  const member = await prisma.organizationMember.findUnique({ where: { id: memberId } });
  if (!member || member.role === "OWNER" || member.userId === session.user.id) {
    return NextResponse.json({ error: "Cannot change this role" }, { status: 400 });
  }

  // Only owners can assign OWNER role
  if (newRole === "OWNER" && currentUserMembership.role !== "OWNER") {
    return NextResponse.json({ error: "Only owners can assign owner role" }, { status: 403 });
  }

  await prisma.organizationMember.update({
    where: { id: memberId },
    data: { role: newRole },
  });
  return NextResponse.json({ success: true });
} 