import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// This is a placeholder for WebSocket functionality
// In a real implementation, you would use Socket.IO with Next.js
// For now, we'll create a simple endpoint that can be used for WebSocket connections

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ 
    message: 'WebSocket endpoint ready',
    userId: session.user.id 
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, callId, data } = body;

    switch (action) {
      case 'join-call':
        // Verify user has access to this call
        const call = await prisma.call.findFirst({
          where: {
            id: callId,
            organization: {
              members: {
                some: {
                  userId: session.user.id,
                  status: 'ACTIVE',
                },
              },
            },
          },
        });

        if (!call) {
          return NextResponse.json({ error: 'Access denied to this call' }, { status: 403 });
        }

        return NextResponse.json({ success: true, message: 'Joined call' });

      case 'note-update':
        const { noteId, content: noteContent } = data;
        
        // Verify user owns this note
        const note = await prisma.callNote.findFirst({
          where: {
            id: noteId,
            userId: session.user.id,
            callId,
          },
        });

        if (!note) {
          return NextResponse.json({ error: 'Note not found or access denied' }, { status: 404 });
        }

        // Update note
        const updatedNote = await prisma.callNote.update({
          where: { id: noteId },
          data: { content: noteContent },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        });

        return NextResponse.json({ 
          success: true, 
          note: {
            id: updatedNote.id,
            content: updatedNote.content,
            userId: updatedNote.userId,
            userName: updatedNote.user.name || updatedNote.user.email,
            updatedAt: updatedNote.updatedAt,
          }
        });

      case 'new-note':
        const { content: newNoteContent } = data;

        // Create new note
        const newNote = await prisma.callNote.create({
          data: {
            content: newNoteContent,
            userId: session.user.id,
            callId,
          },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        });

        return NextResponse.json({ 
          success: true, 
          note: {
            id: newNote.id,
            content: newNote.content,
            userId: newNote.userId,
            userName: newNote.user.name || newNote.user.email,
            createdAt: newNote.createdAt,
            updatedAt: newNote.updatedAt,
          }
        });

      case 'call-status-update':
        const { status } = data;

        // Update call status
        await prisma.call.update({
          where: { id: callId },
          data: { status: status as any },
        });

        return NextResponse.json({ success: true, status });

      case 'ai-insight':
        const { type, content: insightContent, confidence, timestamp } = data;

        // Save insight to database
        const insight = await prisma.callInsight.create({
          data: {
            type: type as any,
            content: insightContent,
            confidence,
            timestamp,
            callId,
          },
        });

        return NextResponse.json({ success: true, insight });

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('WebSocket action error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 