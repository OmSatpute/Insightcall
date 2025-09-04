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

    // Check if user is a participant in this call
    const participant = call.participants.find(p => p.userId === session.user.id);
    if (!participant) {
      return NextResponse.json({ error: "You are not a participant in this call" }, { status: 403 });
    }

    // Remove the user from participants
    await prisma.callParticipant.delete({
      where: { id: participant.id },
    });

    // Check if any participants remain
    const remainingParticipants = await prisma.callParticipant.count({
      where: { callId },
    });

    // If no participants remain and the call is in progress, end it
    if (remainingParticipants === 0 && call.status === "IN_PROGRESS") {
      await prisma.call.update({
        where: { id: callId },
        data: {
          status: "COMPLETED",
          updatedAt: new Date(),
        },
      });
    }

    return NextResponse.json({ 
      success: true,
      message: "Left call successfully",
      callEnded: remainingParticipants === 0
    });
  } catch (error: any) {
    console.error("Error leaving call:", error);
    return NextResponse.json(
      { error: "Failed to leave call" },
      { status: 500 }
    );
  }
} 