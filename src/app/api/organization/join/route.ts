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

    const { inviteCode } = await req.json();

    if (!inviteCode) {
      return NextResponse.json({ error: "Invitation code is required" }, { status: 400 });
    }

    // Check if user is already part of an organization
    const existingMembership = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
    });

    if (existingMembership) {
      return NextResponse.json({ error: "You are already part of an organization" }, { status: 400 });
    }

    // For now, we'll use a simple approach where the invite code is the organization ID
    // In a real app, you'd have a separate Invitation model with codes
    const organization = await prisma.organization.findUnique({
      where: { id: inviteCode },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!organization) {
      return NextResponse.json({ error: "Invalid invitation code" }, { status: 400 });
    }

    // Add user to organization as member
    const membership = await prisma.organizationMember.create({
      data: {
        userId: session.user.id,
        organizationId: organization.id,
        role: "MEMBER",
        status: "ACTIVE",
      },
      include: {
        user: true,
        organization: true,
      },
    });

    return NextResponse.json({
      membership,
      message: "Successfully joined organization",
    });
  } catch (err: any) {
    console.error("Error joining organization:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
} 