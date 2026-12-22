import crypto from "crypto";
import { prisma } from "./prisma";

const FONEPAY_GENERATE_URL =
  "https://merchantapi.fonepay.com/api/merchant/merchantDetailsForThirdParty/thirdPartyDynamicQrDownload";
const FONEPAY_CHECK_URL =
  "https://merchantapi.fonepay.com/api/merchant/merchantDetailsForThirdParty/thirdPartyDynamicQrGetStatus";

const SECRET = process.env.SESSION_SECRET || "stocksellclothing-super-admin-secret-key-2026";
const TOKEN_TTL_MS = 30 * 60 * 1000;
const PAID_STATUSES = ["success", "completed", "paid"];

function generateHMAC(secret: string, message: string): string {
  return crypto.createHmac("sha512", secret).update(message).digest("hex");
}

interface FonepayCreds {
  merchantCode: string;
  username: string;
  password: string;
  apiKey: string;
}

export async function isFonepayEnabled(): Promise<boolean> {
  const settings = await prisma.settings.findFirst();
  return (settings?.fonepayConfig as { enabled?: boolean } | null)?.enabled !== false;
}

async function getCreds(): Promise<FonepayCreds | null> {
  const settings = await prisma.settings.findFirst();
  const c = (settings?.fonepayConfig as any) || {};
  if (c.merchantCode && c.username && c.password && c.apiKey) return c;
  return null;
}

/** Sandbox simulation is only ever allowed outside production. */
const sandboxAllowed = () => process.env.NODE_ENV !== "production";

// ---- Payment token: binds a PRN to the amount it was issued for (tamper-proof) ----

export function signPaymentToken(prn: string, amount: number): string {
  const data = Buffer.from(JSON.stringify({ prn, amount, exp: Date.now() + TOKEN_TTL_MS })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function readPaymentToken(token: unknown): { prn: string; amount: number } | null {
  try {
    if (typeof token !== "string") return null;
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString());
    if (!parsed.prn || Date.now() > parsed.exp) return null;
    return { prn: parsed.prn, amount: Number(parsed.amount) };
  } catch {
    return null;
  }
}

// ---- Fonepay calls ----

export interface FonepayDynamicQrResult {
  qrString: string;
  websocketUrl: string | null;
  prn: string;
  paymentToken: string;
  merchantCode: string;
  isSimulated: boolean;
}

/** Step 1: ask Fonepay for a dynamic QR string + websocket URL. Throws on any failure. */
export async function requestFonepayDynamicQr(params: {
  amount: number;
  remarks?: string;
}): Promise<FonepayDynamicQrResult> {
  const amountStr = params.amount.toFixed(2);
  const prn = crypto.randomUUID();
  const creds = await getCreds();

  if (!creds) {
    if (!sandboxAllowed()) throw new Error("Fonepay is not configured");
    const qrString = `00020101021226580010np.fonepay0112STOCKSEL015204549953035245405${amountStr}5802NP5908STOCKSEL6009KATHMANDU62190115${prn.slice(0, 15)}6304ABCD`;
    return { qrString, websocketUrl: null, prn, paymentToken: signPaymentToken(prn, params.amount), merchantCode: "STOCKSEL01", isSimulated: true };
  }

  const { qrString, websocketUrl } = await generateQrWithCreds(creds, prn, amountStr, params.remarks);
  return {
    qrString,
    websocketUrl,
    prn,
    paymentToken: signPaymentToken(prn, params.amount),
    merchantCode: creds.merchantCode,
    isSimulated: false,
  };
}

/** Calls Fonepay's QR generation API. Throws Error(<Fonepay's message>) on any failure. */
async function generateQrWithCreds(creds: FonepayCreds, prn: string, amountStr: string, remarks?: string) {
  const remarks1 = (remarks || "Stock Sell Clothing Order").trim().slice(0, 25) || "Stock Sell Clothing Order";
  const remarks2 = "via QR";
  const dataValidation = generateHMAC(
    creds.apiKey,
    `${amountStr},${prn},${creds.merchantCode},${remarks1},${remarks2}`
  );

  const res = await fetch(FONEPAY_GENERATE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amountStr,
      remarks1,
      remarks2,
      prn,
      merchantCode: creds.merchantCode,
      dataValidation,
      username: creds.username,
      password: creds.password,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await res.json();
  if (!data.success || !data.qrMessage) {
    throw new Error(String(data.message || "Fonepay did not return a QR").trim());
  }
  return { qrString: data.qrMessage as string, websocketUrl: (data.thirdpartyQrWebSocketUrl as string) || null };
}

/** Admin "save credentials" check: generate a Rs. 1 QR with the given credentials. Throws if it fails. */
export async function testFonepayCredentials(creds: FonepayCreds): Promise<void> {
  await generateQrWithCreds(creds, crypto.randomUUID(), "1.00", "Credential test");
}

/** Step 3: ask Fonepay whether this PRN has been paid. Returns false on any error. */
export async function isFonepayPaid(prn: string): Promise<boolean> {
  const creds = await getCreds();
  if (!creds) return sandboxAllowed(); // dev-only: simulated QR counts as paid on verify

  try {
    const res = await fetch(FONEPAY_CHECK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prn,
        merchantCode: creds.merchantCode,
        dataValidation: generateHMAC(creds.apiKey, `${prn},${creds.merchantCode}`),
        username: creds.username,
        password: creds.password,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();
    return PAID_STATUSES.includes(String(data.paymentStatus ?? "").toLowerCase());
  } catch (err: any) {
    console.error("Fonepay verify error:", err.message);
    return false;
  }
}
