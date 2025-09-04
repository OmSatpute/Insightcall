import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const callId = params.id;
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch the call
    const call = await prisma.call.findUnique({
      where: { id: callId },
      include: {
        participants: true,
      },
    });

    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    // Check if user is ADMIN or OWNER in the org, or the call creator
    const orgMember = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        organizationId: call.organizationId,
        status: "ACTIVE",
      },
    });

    // Check if user is a participant in the call
    const isParticipant = call.participants.some(p => p.userId === session.user.id);

    const canEndCall = 
      call.userId === session.user.id || // Call creator can always end
      orgMember?.role === 'OWNER' || // Owners can always end
      (orgMember?.role === 'ADMIN' && isParticipant); // Admins can end if they're participants

    if (!canEndCall) {
      return NextResponse.json({ error: "Not authorized to end this call" }, { status: 403 });
    }

    // Calculate call duration
    const startTime = new Date(call.createdAt);
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

    // Update call status and duration
    await prisma.call.update({
      where: { id: callId },
      data: {
        status: "COMPLETED",
        duration: duration,
        updatedAt: endTime,
      },
    });

    // Remove all participants from the call
    await prisma.callParticipant.deleteMany({
      where: { callId },
    });

    return NextResponse.json({ 
      success: true,
      message: "Call ended successfully",
      duration: duration
    });
  } catch (error: any) {
    console.error("Error ending call:", error);
    return NextResponse.json(
      { error: "Failed to end call" },
      { status: 500 }
    );
  }
} 