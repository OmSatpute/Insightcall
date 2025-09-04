import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, date, time, assignees } = body;
    if (!title || !date || !time || !assignees || assignees.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find the user's active organization and role
    const orgMembership = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      include: { organization: true },
    });
    if (!orgMembership) {
      return NextResponse.json({ error: "No active organization" }, { status: 404 });
    }
    if (!['ADMIN', 'OWNER'].includes(orgMembership.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Parse date/time into a Date object
    const scheduledAt = new Date(`${date}T${time}`);

    // Determine user and team assignees
    const userIds = [];
    const teamIds = [];
    for (const id of assignees) {
      // Better check: try to find if it's a user first, then team
      const user = await prisma.user.findUnique({ where: { id } });
      if (user) {
        userIds.push(id);
      } else {
        const team = await prisma.team.findUnique({ where: { id } });
        if (team) {
          teamIds.push(id);
        }
      }
    }

    // Expand team members
    let allUserIds = [...userIds];
    if (teamIds.length > 0) {
      const teamMembers = await prisma.teamMember.findMany({
        where: { teamId: { in: teamIds } },
        select: { userId: true },
      });
      allUserIds.push(...teamMembers.map((tm: { userId: string }) => tm.userId));
    }
    // Remove duplicates
    allUserIds = Array.from(new Set(allUserIds));

    // Only add the current user if no assignees were selected (as a fallback)
    if (allUserIds.length === 0) {
      allUserIds.push(session.user.id);
    }

    // Create the call (assign to first user or null)
    const call = await prisma.call.create({
      data: {
        title,
        description: description || null,
        status: "SCHEDULED",
        scheduledFor: scheduledAt,
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: allUserIds[0] || session.user.id,
        organizationId: orgMembership.organizationId,
        duration: 3600, // default 1 hour
      },
    });

    // Fetch user info for all participants
    let userInfoMap: Record<string, { name: string; email: string | null }> = {};
    if (allUserIds.length > 0) {
      const users = await prisma.user.findMany({
        where: { id: { in: allUserIds } },
        select: { id: true, name: true, email: true },
      });
      userInfoMap = Object.fromEntries(users.map((u: { id: string; name: string | null; email: string | null }) => [u.id, { name: u.name || '', email: u.email || null }]));
    }

    // Add participants
    if (allUserIds.length > 0) {
      try {
        const participantData = allUserIds.map((userId) => ({
          callId: call.id,
          userId,
          name: userInfoMap[userId]?.name || '',
          email: userInfoMap[userId]?.email || '',
          role: '',
        }));
        
        await prisma.callParticipant.createMany({
          data: participantData,
        });
      } catch (error) {
        // Try creating participants one by one to see which one fails
        for (const userId of allUserIds) {
          try {
            await prisma.callParticipant.create({
              data: {
                callId: call.id,
                userId,
                name: userInfoMap[userId]?.name || '',
                email: userInfoMap[userId]?.email || '',
                role: '',
              },
            });
          } catch (individualError) {
            // Continue with other participants
          }
        }
      }
    }

    return NextResponse.json({ call });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
} 