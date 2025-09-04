import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const callId = params.id;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!callId) {
    return NextResponse.json({ error: "Missing call ID" }, { status: 400 });
  }

  // Fetch the call with participants, insights, etc.
  const call = await prisma.call.findUnique({
    where: { id: callId },
    include: {
      participants: {
        include: {
          user: true,
        },
      },
      insights: true,
    },
  });
  if (!call) {
    return NextResponse.json({ error: "Call not found" }, { status: 404 });
  }

  // Check if user is a member of the call's organization
  const orgMember = await prisma.organizationMember.findFirst({
    where: {
      userId: session.user.id,
      organizationId: call.organizationId,
      status: "ACTIVE",
    },
  });
  if (!orgMember) {
    return NextResponse.json({ error: "Not authorized for this call" }, { status: 404 });
  }

  // Add the user's organization role to the call object
  const callWithRole = {
    ...call,
    organizationRole: orgMember.role,
  };

  return NextResponse.json({ call: callWithRole });
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const callId = params.id;
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Fetch the call
    const call = await prisma.call.findUnique({ where: { id: callId } });
    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }
    // Check if user is ADMIN or OWNER in the org
    const orgMember = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        organizationId: call.organizationId,
        status: "ACTIVE",
      },
    });
    if (!orgMember || !['ADMIN', 'OWNER'].includes(orgMember.role)) {
      return NextResponse.json({ error: "Not authorized to delete this call" }, { status: 403 });
    }
    // Delete participants first
    await prisma.callParticipant.deleteMany({ where: { callId } });
    // Delete the call
    await prisma.call.delete({ where: { id: callId } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const callId = params.id;
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Check for existing pending request
    const existing = await prisma.callDeleteRequest.findFirst({
      where: { callId, userId: session.user.id, status: 'PENDING' },
    });
    if (existing) {
      return NextResponse.json({ error: "You have already requested deletion for this call." }, { status: 400 });
    }
    // Create new delete request
    const request = await prisma.callDeleteRequest.create({
      data: {
        callId,
        userId: session.user.id,
        status: 'PENDING',
      },
    });
    // TODO: Notify admins (e.g., via websocket or notification system)
    return NextResponse.json({ request });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const callId = params.id;
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    
    // Handle joining a call
    if (body.action === 'join') {
      console.log('Join call request received for user:', session.user.id, 'call:', callId);
      
      const call = await prisma.call.findUnique({
        where: { id: callId },
      });
      
      if (!call) {
        console.log('Call not found:', callId);
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
      }
      
      // Check if user is a member of the call's organization
      const orgMember = await prisma.organizationMember.findFirst({
        where: {
          userId: session.user.id,
          organizationId: call.organizationId,
          status: "ACTIVE",
        },
      });
      
      if (!orgMember) {
        console.log('User not authorized to join call:', session.user.id);
        return NextResponse.json({ error: "Not authorized to join this call" }, { status: 403 });
      }
      
      // Check if user is already a participant
      const existingParticipant = await prisma.callParticipant.findFirst({
        where: { callId, userId: session.user.id },
      });
      
      if (existingParticipant) {
        console.log('User already a participant:', session.user.id);
        return NextResponse.json({ success: true, message: "Already a participant" });
      }
      
      // Add the user as a participant
      console.log('Adding user as participant:', session.user.id);
      await prisma.callParticipant.create({
        data: {
          name: session.user.name || "Unknown",
          email: session.user.email || "",
          role: "participant",
          userId: session.user.id,
          callId: callId,
        },
      });
      
      console.log('Successfully added user as participant:', session.user.id);
      return NextResponse.json({ success: true, message: "Joined call successfully" });
    }
    
    // Handle starting a scheduled call
    if (body.status === 'IN_PROGRESS') {
      const call = await prisma.call.findUnique({
        where: { id: callId },
      });
      
      if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
      }
      
      // Check if user can start the call (creator, admin, or owner)
      const orgMember = await prisma.organizationMember.findFirst({
        where: {
          userId: session.user.id,
          organizationId: call.organizationId,
          status: "ACTIVE",
        },
      });
      
      const canStartCall = 
        call.userId === session.user.id || 
        orgMember?.role === 'ADMIN' || 
        orgMember?.role === 'OWNER';
      
      if (!canStartCall) {
        return NextResponse.json({ error: "Not authorized to start this call" }, { status: 403 });
      }
      
      // Update call status to IN_PROGRESS
      await prisma.call.update({
        where: { id: callId },
        data: {
          status: 'IN_PROGRESS',
          updatedAt: new Date(),
        },
      });
      
      // Add the user as a participant if not already present
      const existingParticipant = await prisma.callParticipant.findFirst({
        where: { callId, userId: session.user.id },
      });
      
      if (!existingParticipant) {
        await prisma.callParticipant.create({
          data: {
            name: session.user.name || "Unknown",
            email: session.user.email || "",
            role: "host",
            userId: session.user.id,
            callId: callId,
          },
        });
      }
      
      return NextResponse.json({ success: true });
    }
    
    // Handle leaving call (original functionality)
    await prisma.callParticipant.deleteMany({
      where: { callId, email: session.user.email },
    });
    
    // Check if any participants remain
    const remaining = await prisma.callParticipant.count({ where: { callId } });
    if (remaining === 0) {
      // No participants left, but don't change the call status
      // The call will remain in its current status
    }
    
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
} 