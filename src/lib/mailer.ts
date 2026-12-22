import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

interface SmtpConfig {
  host?: string;
  port?: number | string;
  user?: string;
  pass?: string;
  fromEmail?: string;
  adminEmail?: string;
}

export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  const settings = await prisma.settings.findFirst();
  const cfg = settings?.smtpConfig as SmtpConfig | null;
  if (!cfg?.host || !cfg.port) return null;
  return cfg;
}

export async function sendMail(
  cfg: SmtpConfig,
  opts: { to: string; subject: string; html: string; replyTo?: string }
) {
  const port = Number(cfg.port);
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port,
    secure: port === 465,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
  });
  await transporter.sendMail({
    from: `"Stock Sell Clothing" <${cfg.fromEmail || cfg.user}>`,
    ...opts,
  });
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

interface OrderEmailData {
  orderId: string;
  customerName: string;
  email: string;
  paymentMethod: string;
  deliveryAddress: string;
  orderItems: { productName: string; productPrice: number; productQuantity: number; selectedColor?: string }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
}

export async function sendOrderConfirmation(order: OrderEmailData) {
  const cfg = await getSmtpConfig();
  if (!cfg) return;

  const money = (n: number) => `Rs. ${Number(n).toLocaleString("en-IN")}`;
  const trackUrl = `${SITE_URL}/track/${encodeURIComponent(order.orderId)}`;
  const rows = order.orderItems
    .map(
      (i) => `<tr>
<td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(String(i.productName))}${i.selectedColor ? `<br/><small style="color:#888">Color: ${escapeHtml(String(i.selectedColor))}</small>` : ""}</td>
<td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${Number(i.productQuantity)}</td>
<td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${money(Number(i.productPrice) * Number(i.productQuantity))}</td>
</tr>`
    )
    .join("");

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
<h2 style="color:#db2777">Thank you for your order, ${escapeHtml(order.customerName)}!</h2>
<p>Your order <b>#${escapeHtml(order.orderId)}</b> has been placed.</p>
<table style="width:100%;border-collapse:collapse;font-size:14px">
<thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid #eee">Item</th><th style="padding:8px;border-bottom:2px solid #eee">Qty</th><th style="text-align:right;padding:8px;border-bottom:2px solid #eee">Price</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<p style="text-align:right;font-size:14px">Subtotal: ${money(order.subtotal)}<br/>Delivery: ${money(order.deliveryCharge)}<br/><b style="font-size:16px">Total: ${money(order.total)}</b></p>
<p style="font-size:14px"><b>Payment:</b> ${escapeHtml(order.paymentMethod === "fonepay" ? "Fonepay" : "Cash on Delivery")}<br/><b>Deliver to:</b> ${escapeHtml(order.deliveryAddress)}</p>
<p style="text-align:center;margin:28px 0"><a href="${trackUrl}" style="background:#db2777;color:#fff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold">Track Order</a></p>
<p style="font-size:12px;color:#888">Stock Sell Clothing Team</p>
</div>`;

  await sendMail(cfg, { to: order.email, subject: `Order confirmed #${order.orderId} - Stock Sell Clothing`, html });
}
