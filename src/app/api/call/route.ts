import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find the user's active organization
  const orgMembership = await prisma.organizationMember.findFirst({
    where: {
      userId: session.user.id,
      status: "ACTIVE",
    },
  });
  if (!orgMembership) {
    return NextResponse.json({ error: "No active organization" }, { status: 404 });
  }

  // Fetch all calls for the organization, including participants
  const calls = await prisma.call.findMany({
    where: {
      organizationId: orgMembership.organizationId,
    },
    include: {
      participants: true,
    },
    orderBy: { scheduledFor: "asc" },
  });

  return NextResponse.json({ calls });
} 