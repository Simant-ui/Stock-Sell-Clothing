import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "stocksellclothing_admin_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "stocksellclothing-super-admin-secret-key-2026";

export function signToken(email: string): string {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const data = JSON.stringify({ email, expiresAt });
  const signature = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("hex");
  return `${Buffer.from(data).toString("base64")}.${signature}`;
}

export function verifyToken(token: string): { valid: boolean; email?: string } {
  try {
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return { valid: false };

    const data = Buffer.from(payloadB64, "base64").toString("utf-8");
    const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("hex");
    if (signature !== expectedSig) return { valid: false };

    const parsed = JSON.parse(data);
    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) return { valid: false };
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  return !!token && verifyToken(token).valid;
}
