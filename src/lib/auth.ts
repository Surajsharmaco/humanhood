import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "humanhood_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "dev-humanhood-local-session-secret-change-in-production"
  );
}

export interface AdminSessionPayload {
  email: string;
  role: "admin";
  exp: number;
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const configuredEmail = (
    process.env.ADMIN_EMAIL || "admin@humanhood.org.example"
  )
    .trim()
    .toLowerCase();

  if (email.trim().toLowerCase() !== configuredEmail) {
    return false;
  }

  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  if (configuredHash && configuredHash.includes(":")) {
    const [salt, storedHex] = configuredHash.split(":");
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(storedHex, "hex");
    if (derived.length !== storedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, storedBuf);
  }

  const configuredPass =
    process.env.ADMIN_PASSWORD || "humanhood-dev-admin";
  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(configuredPass, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function signAdminToken(email: string): string {
  const payload: AdminSessionPayload = {
    email,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): AdminSessionPayload | null {
  if (!token || !token.includes(".")) {
    return null;
  }
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSessionPayload;
    if (
      payload.role !== "admin" ||
      typeof payload.exp !== "number" ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}
