import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    console.log("Testing database connection...");
    
    // Test the connection by trying to count users
    const userCount = await prisma.user.count();
    
    console.log("Database connection successful. User count:", userCount);
    
    return NextResponse.json({ 
      success: true, 
      message: "Database connection working",
      userCount 
    });
  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
} 