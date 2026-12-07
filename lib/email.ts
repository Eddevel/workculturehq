import nodemailer from "nodemailer";

export interface SendTicketEmailParams {
  to: string;
  userName: string;
  eventTitle: string;
  ticketId: string;
  pdfBase64: string;
  qrCodeDataUrl?: string;
}

function createGmailTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });
}

export async function sendTicketEmail(params: SendTicketEmailParams): Promise<void> {
  const transporter = createGmailTransporter();
  const gmailUser = process.env.GMAIL_USER;
  const from =
    process.env.EMAIL_FROM ||
    (gmailUser ? `"WorkCulture HQ" <${gmailUser}>` : "WorkCulture HQ <tickets@workculturehq.com>");

  if (!transporter) {
    console.warn("GMAIL_USER or GMAIL_APP_PASSWORD is not set; skipping ticket email send.");
    return;
  }

  const qrBlock = params.qrCodeDataUrl
    ? `<p style="margin:16px 0;"><img src="${params.qrCodeDataUrl}" alt="Ticket QR Code" width="180" height="180" /></p>`
    : "";

  await transporter.sendMail({
    from,
    to: params.to,
    subject: `Your Ticket for ${params.eventTitle} (${params.ticketId})`,
    html: `
      <div style="font-family:sans-serif;line-height:1.5;color:#0f172a;">
        <h2>WorkCulture HQ — Official Ticket</h2>
        <p>Hi ${params.userName},</p>
        <p>Your registration for <strong>${params.eventTitle}</strong> is confirmed.</p>
        <p><strong>Ticket ID:</strong> ${params.ticketId}</p>
        ${qrBlock}
        <p>Your PDF ticket is attached. Present the QR code at the entrance.</p>
      </div>
    `,
    attachments: [
      {
        filename: `${params.ticketId}.pdf`,
        content: Buffer.from(params.pdfBase64, "base64"),
        contentType: "application/pdf",
      },
    ],
  });
}