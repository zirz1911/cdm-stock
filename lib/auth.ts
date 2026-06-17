import { createHmac, randomBytes } from "crypto";

const ADMIN_EMAIL = "patipan.tu23@gmail.com";
const ADMIN_PASSWORD = "P@tip4n1911";
const SECRET = process.env.AUTH_SECRET || "cdm-stock-secret-key-change-in-production";

export function verifyCredentials(email: string, password: string): boolean {
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

export function signToken(payload: object): string {
  const data = JSON.stringify({ ...payload, _rnd: randomBytes(4).toString("hex") });
  const sig = createHmac("sha256", SECRET).update(data).digest("hex");
  return Buffer.from(data).toString("base64url") + "." + sig;
}

export function verifyToken(token: string): { email: string; exp: number } | null {
  try {
    const [dataB64, sig] = token.split(".");
    const data = Buffer.from(dataB64, "base64url").toString();
    const expected = createHmac("sha256", SECRET).update(data).digest("hex");
    if (sig !== expected) return null;
    const payload = JSON.parse(data);
    if (!payload.email || !payload.exp || Date.now() > payload.exp * 1000) return null;
    return { email: payload.email, exp: payload.exp };
  } catch { return null; }
}
