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

    const { organizationId, email, role } = await req.json();
    
    if (!organizationId || !email || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if user is admin/owner of the organization
    const userMembership = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: session.user.id,
          organizationId,
        },
      },
    });

    if (!userMembership || (userMembership.role !== "OWNER" && userMembership.role !== "ADMIN")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    // Check if owner is trying to assign OWNER role (only owners can do this)
    if (role === "OWNER" && userMembership.role !== "OWNER") {
      return NextResponse.json({ error: "Only owners can assign owner role" }, { status: 403 });
    }

    // Find or create the user
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Create a placeholder user (they'll complete registration when they sign up)
      user = await prisma.user.create({
        data: {
          email,
          name: email.split("@")[0], // Use email prefix as name
        },
      });
    }

    // Check if user is already a member
    const existingMembership = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId,
        },
      },
    });

    if (existingMembership) {
      // Update existing membership
      await prisma.organizationMember.update({
        where: { id: existingMembership.id },
        data: { role, status: "PENDING" },
      });
    } else {
      // Create new membership
      await prisma.organizationMember.create({
        data: {
          userId: user.id,
          organizationId,
          role,
          status: "PENDING",
          invitedBy: session.user.id,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
} 