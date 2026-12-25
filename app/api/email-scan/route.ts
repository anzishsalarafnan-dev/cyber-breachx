import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().trim().email().max(254),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid email address" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const url = new URL("https://leakcheck.io/api/public");
    url.searchParams.set("check", email);

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Breach API unavailable" },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (data.success === false && data.error !== "Not found") {
      return NextResponse.json(
        { success: false, error: data.error || "Lookup failed" },
        { status: 502 }
      );
    }

    const found = Number(
      data.success === false ? 0 : data.found ?? 0
    );

    const sources = Array.isArray(data.sources)
      ? data.sources
      : [];

    const fields = Array.isArray(data.fields)
      ? data.fields
      : [];

    let historySaved = false;

    try {
      await prisma.scan.create({
        data: {
          email,
          breachCount: Number.isFinite(found) ? found : 0,
          status: found > 0 ? "FOUND" : "CLEAN",
          sources: JSON.parse(JSON.stringify(sources)),
        },
      });

      historySaved = true;
    } catch {
      historySaved = false;
    }

    return NextResponse.json({
      success: true,
      email,
      found,
      fields,
      sources,
      provider: "LeakCheck",
      checkedAt: new Date().toISOString(),
      historySaved,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to connect to breach service" },
      { status: 500 }
    );
  }
}
