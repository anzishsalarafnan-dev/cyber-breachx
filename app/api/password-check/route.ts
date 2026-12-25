import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password = body.password;

    if (typeof password !== "string" || password.length === 0 || password.length > 1024) {
      return NextResponse.json(
        { success: false, error: "Invalid password" },
        { status: 400 }
      );
    }

    const sha1 = createHash("sha1")
      .update(password, "utf8")
      .digest("hex")
      .toUpperCase();

    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`,
      {
        headers: {
          "Add-Padding": "true",
          "User-Agent": "BREACHX-Security-Checker",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Password checking service unavailable" },
        { status: 502 }
      );
    }

    const data = await response.text();

    const match = data
      .split("\n")
      .find((line) => line.split(":")[0]?.trim() === suffix);

    const count = match ? Number(match.split(":")[1]?.trim()) : 0;

    return NextResponse.json({
      success: true,
      compromised: count > 0,
      occurrences: count,
      message: count > 0
        ? "This password was found in known data breaches."
        : "No match found in the Pwned Passwords dataset.",
      provider: "Have I Been Pwned",
      method: "k-anonymity",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to check password right now." },
      { status: 500 }
    );
  }
}
