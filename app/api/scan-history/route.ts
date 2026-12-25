import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/admin-auth";

export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const scans = await prisma.scan.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        email: true,
        breachCount: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      total: scans.length,
      scans,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to load scan history" },
      { status: 500 }
    );
  }
}
