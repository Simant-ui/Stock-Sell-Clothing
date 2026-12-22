import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSmtpConfig, sendMail, escapeHtml } from "@/lib/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 255);
    const email = String(body.email || "").trim().slice(0, 255);
    const phone = String(body.phone || "").trim().slice(0, 50);
    const subject = String(body.subject || "").trim().slice(0, 255);
    const message = String(body.message || "").trim().slice(0, 5000);

    if (!name || !subject || !message || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please fill in your name, a valid email, subject and message." },
        { status: 400 }
      );
    }

    await prisma.message.create({
      data: { name, email, phone: phone || null, subject, message },
    });

    // Emails are best-effort: the message is already saved.
    try {
      const cfg = await getSmtpConfig();
      if (cfg) {
        const adminEmail =
          cfg.adminEmail || cfg.fromEmail || process.env.ADMIN_EMAIL || "";
        if (adminEmail) {
          await sendMail(cfg, {
            to: adminEmail,
            replyTo: email,
            subject: `New contact message: ${subject}`,
            html: `<h3>New message from ${escapeHtml(name)}</h3>
<p><b>Email:</b> ${escapeHtml(email)}<br/><b>Phone:</b> ${escapeHtml(phone || "-")}<br/><b>Subject:</b> ${escapeHtml(subject)}</p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
          });
        }
        await sendMail(cfg, {
          to: email,
          subject: "Thank you for contacting Stock Sell Clothing",
          html: `<p>Hi ${escapeHtml(name)},</p>
<p>Thank you for contacting Stock Sell Clothing. We have received your message and our team will get back to you shortly.</p>
<p><b>Your message:</b></p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>
<p>Warm regards,<br/>Stock Sell Clothing Team</p>`,
        });
      }
    } catch (mailError) {
      console.error("Contact email failed", mailError);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
