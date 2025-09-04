import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { organizationId } = await req.json();
  if (!organizationId) {
    return NextResponse.json({ error: "Missing organizationId" }, { status: 400 });
  }

  const membership = await prisma.organizationMember.findFirst({
    where: {
      userId: session.user.id,
      organizationId,
      status: "PENDING",
    },
  });

  if (!membership) {
    return NextResponse.json({ error: "No pending invitation found" }, { status: 404 });
  }

  await prisma.organizationMember.update({
    where: { id: membership.id },
    data: { status: "ACTIVE", joinedAt: new Date() },
  });

  return NextResponse.json({ success: true });
} 