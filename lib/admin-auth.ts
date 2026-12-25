import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function verifyAdmin() {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret) return false;

    const cookieStore = await cookies();
    const token = cookieStore.get("breachx_admin_session")?.value;

    if (!token) return false;

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return payload.role === "ADMIN" &&
      payload.email === process.env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}
