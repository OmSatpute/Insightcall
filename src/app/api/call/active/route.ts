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

  // Fetch active calls for the org with participants
  const activeCalls = await prisma.call.findMany({
    where: {
      organizationId: orgMembership.organizationId,
      status: "IN_PROGRESS",
    },
    include: {
      participants: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Metrics
  const activeCallCount = activeCalls.length;
  const avgSentiment = activeCalls.length > 0
    ? (activeCalls.reduce((sum, c) => sum + (Number(c.sentiment) || 0), 0) / activeCalls.length)
    : null;

  return NextResponse.json({
    activeCalls,
    metrics: {
      activeCallCount,
      avgSentiment,
    },
  });
} 