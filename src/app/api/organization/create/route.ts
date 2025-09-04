import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    console.log('Organization creation - Session:', session);
    console.log('Organization creation - User ID:', session?.user?.id);
    
    if (!session || !session.user?.id) {
      console.log('Organization creation - Unauthorized');
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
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

    // Create organization and add user as owner
    const organization = await prisma.organization.create({
      data: {
        name,
        description,
        members: {
          create: {
            userId: session.user.id,
            role: "OWNER",
            status: "ACTIVE",
          },
        },
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    return NextResponse.json({
      organization,
      message: "Organization created successfully",
    });
  } catch (err: any) {
    console.error("Error creating organization:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
} 