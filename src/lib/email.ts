import nodemailer from "nodemailer";

type Mail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

function transport() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

export async function sendMail(mail: Mail) {
  const from = process.env.SMTP_FROM ?? "BrixelHost <noreply@brixelhost.com>";
  const smtp = transport();
  if (!smtp) {
    console.info("[email:console]", { from, ...mail });
    return { delivered: false, via: "console" as const };
  }
  await smtp.sendMail({ from, ...mail });
  return { delivered: true, via: "smtp" as const };
}

export function brandedHtml(title: string, body: string) {
  return `<!doctype html>
<html><body style="font-family:Inter,Arial,sans-serif;background:#0b1220;color:#0b1220;padding:24px;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;">
    <tr><td>
      <p style="font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#12b5a0;font-weight:700;margin:0 0 12px;">BrixelHost</p>
      <h1 style="font-size:22px;margin:0 0 16px;">${title}</h1>
      <div style="font-size:15px;line-height:1.6;color:#334155;">${body}</div>
      <p style="margin-top:28px;font-size:12px;color:#64748b;">Need help? Reply to this email or open a ticket in your client area.</p>
    </td></tr>
  </table>
</body></html>`;
}
