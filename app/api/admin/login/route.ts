import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import { SignJWT } from "jose";
import {
  checkLoginLimit,
  failedLogin,
  clearLoginAttempts,
} from "@/lib/admin-rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || "unknown";

    const limit = checkLoginLimit(ip);

    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many attempts. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfter) },
        }
      );
    }

    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!adminEmail || !passwordHash || !secret) {
      return NextResponse.json(
        { success: false, error: "Admin configuration missing" },
        { status: 500 }
      );
    }

    console.log("NEXT HASH FORMAT:", passwordHash?.startsWith("$argon2"));
    console.log("NEXT HASH LENGTH:", passwordHash?.length);

    const valid = email === adminEmail &&
      password.length > 0 &&
      await argon2.verify(passwordHash, password);

    if (!valid) {
      failedLogin(ip);
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    clearLoginAttempts(ip);

    const token = await new SignJWT({ role: "ADMIN", email })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("8h")
      .sign(new TextEncoder().encode(secret));

    const response = NextResponse.json({ success: true });

    response.cookies.set("breachx_admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}
