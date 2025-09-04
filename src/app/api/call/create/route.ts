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

    const { title, description } = await req.json();

    // Get user's organization
    const orgMember = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      include: {
        organization: true,
      },
    });

    console.log('Call creation - User ID:', session.user.id);
    console.log('Call creation - Org member found:', !!orgMember);
    
    if (!orgMember) {
      console.log('Call creation - No active organization found');
      return NextResponse.json({ error: "No active organization found" }, { status: 400 });
    }
    
    console.log('Call creation - Organization:', orgMember.organization.name);

    // Create the call
    const call = await prisma.call.create({
      data: {
        title: title || "Untitled Call",
        description: description || "",
        status: "IN_PROGRESS",
        userId: session.user.id,
        organizationId: orgMember.organization.id,
        duration: 0,
      },
    });

    // Add the creator as a participant
    await prisma.callParticipant.create({
      data: {
        name: session.user.name || "Unknown",
        email: session.user.email || "",
        role: "host",
        userId: session.user.id,
        callId: call.id,
      },
    });

    return NextResponse.json({ 
      call,
      redirectUrl: `/call/${call.id}`
    });
  } catch (error: any) {
    console.error("Error creating call:", error);
    return NextResponse.json(
      { error: "Failed to create call" },
      { status: 500 }
    );
  }
} 