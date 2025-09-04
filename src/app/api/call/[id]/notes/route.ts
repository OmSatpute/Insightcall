import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: callId } = await params;

    // Check if user has access to this call
    const call = await prisma.call.findFirst({
      where: {
        id: callId,
        organization: {
          members: {
            some: {
              user: {
                email: session.user.email
              }
            }
          }
        }
      },
      include: {
        organization: true
      }
    });

    if (!call) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    // Get all notes for this call with user information
    const notes = await prisma.callNote.findMany({
      where: {
        callId: callId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Transform notes to include userName
    const transformedNotes = notes.map(note => ({
      id: note.id,
      content: note.content,
      userId: note.userId,
      userName: note.user.name || note.user.email,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt
    }));

    return NextResponse.json({ notes: transformedNotes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: callId } = await params;
    const { content } = await request.json();

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has access to this call
    const call = await prisma.call.findFirst({
      where: {
        id: callId,
        organization: {
          members: {
            some: {
              user: {
                email: session.user.email
              }
            }
          }
        }
      }
    });

    if (!call) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    // Create the note
    const note = await prisma.callNote.create({
      data: {
        content: content.trim(),
        userId: user.id,
        callId: callId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    const transformedNote = {
      id: note.id,
      content: note.content,
      userId: note.userId,
      userName: note.user.name || note.user.email,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt
    };

    return NextResponse.json({ note: transformedNote }, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 