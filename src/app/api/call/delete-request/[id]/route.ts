import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requestId = id;
    if (!requestId) {
      return NextResponse.json({ error: "Missing request ID" }, { status: 400 });
    }

    const body = await req.json();
    const { status } = body;

    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Fetch the delete request
    const deleteRequest = await prisma.callDeleteRequest.findUnique({
      where: { id: requestId },
      include: {
        call: true,
        user: true,
      },
    });

    if (!deleteRequest) {
      return NextResponse.json({ error: "Delete request not found" }, { status: 404 });
    }

    // Check if user is ADMIN or OWNER in the call's organization
    const orgMember = await prisma.organizationMember.findFirst({
      where: {
        userId: session.user.id,
        organizationId: deleteRequest.call.organizationId,
        status: "ACTIVE",
      },
    });

    if (!orgMember || !['ADMIN', 'OWNER'].includes(orgMember.role)) {
      return NextResponse.json({ error: "Not authorized to approve/reject delete requests" }, { status: 403 });
    }

    // Update the delete request status
    await prisma.callDeleteRequest.update({
      where: { id: requestId },
      data: { status },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
} 