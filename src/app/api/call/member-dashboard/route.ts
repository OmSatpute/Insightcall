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

  // Fetch calls where the user is a participant (scheduled or in progress)
  const assignedCalls = await prisma.call.findMany({
    where: {
      organizationId: orgMembership.organizationId,
      status: { in: ["SCHEDULED", "IN_PROGRESS"] },
      OR: [
        {
          participants: {
            some: {
              email: session.user.email,
            },
          },
        },
        {
          userId: session.user.id,
        },
      ],
    },
    include: {
      participants: true,
    },
    orderBy: { scheduledFor: "asc" },
  });

  // Also fetch calls where the user is the owner (this might be redundant now)
  const ownedCalls = await prisma.call.findMany({
    where: {
      organizationId: orgMembership.organizationId,
      userId: session.user.id,
      status: { in: ["SCHEDULED", "IN_PROGRESS"] },
    },
    include: {
      participants: true,
    },
    orderBy: { scheduledFor: "asc" },
  });

  // Combine and deduplicate calls
  const allCalls = [...assignedCalls, ...ownedCalls];
  const uniqueCalls = allCalls.filter((call, index, self) => 
    index === self.findIndex(c => c.id === call.id)
  );

  // Placeholder for notes (could be expanded later)
  // const notes = ...

  return NextResponse.json({
    assignedCalls: uniqueCalls,
    notes: [],
  });
} 