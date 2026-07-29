import crypto from "node:crypto";

/** scrypt PIN hashing, stored as "saltHex:hashHex". */
export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16);
  const dk = crypto.scryptSync(String(pin), salt, 32);
  return salt.toString("hex") + ":" + dk.toString("hex");
}

export function verifyPin(pin: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const dk = crypto.scryptSync(String(pin), Buffer.from(saltHex, "hex"), 32);
  const want = Buffer.from(hashHex, "hex");
  return dk.length === want.length && crypto.timingSafeEqual(dk, want);
}

/** HMAC-signed token: base64url(payload).base64url(hmac). */
export function sign(payload: Record<string, unknown>, secret: string): string {
  const p = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", secret).update(p).digest("base64url");
  return p + "." + mac;
}

export function verify<T = Record<string, unknown>>(
  token: string | undefined | null,
  secret: string,
): T | null {
  if (!token) return null;
  const [p, mac] = token.split(".");
  if (!p || !mac) return null;
  const expected = crypto.createHmac("sha256", secret).update(p).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const obj = JSON.parse(Buffer.from(p, "base64url").toString());
    if (obj.exp && Date.now() > obj.exp) return null;
    return obj as T;
  } catch {
    return null;
  }
}
