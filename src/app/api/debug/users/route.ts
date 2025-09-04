import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        organizations: {
          select: {
            organization: {
              select: {
                id: true,
                name: true,
              }
            },
            role: true,
            status: true,
          }
        }
      }
    });
    
    return NextResponse.json({
      users,
      count: users.length,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return NextResponse.json({ 
      error: err.message || "Server error"
    }, { status: 500 });
  }
} 