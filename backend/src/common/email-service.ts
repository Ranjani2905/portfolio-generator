const RESEND_API_URL = "https://api.resend.com/emails";

export interface SendPasswordResetEmailInput {
  to: string;
  name?: string | null;
  resetToken: string;
  expiresInMinutes?: number;
}

export interface SendVerificationEmailInput {
  to: string;
  name?: string | null;
  verifyToken: string;
  expiresInHours?: number;
}

export interface SendEmailChangeVerificationInput {
  toNewEmail: string;
  name?: string | null;
  confirmToken: string;
  expiresInMinutes?: number;
}

export interface SendSecurityAlertEmailInput {
  to: string;
  name?: string | null;
  eventTitle: string;
  eventDetails: string;
}

export interface SendPortfolioContactEmailInput {
  toOwnerEmail: string;
  ownerName?: string | null;
  portfolioTitle: string;
  portfolioSlug: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export interface SendEmailResult {
  id: string;
  provider: "resend";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const DEFAULT_VERCEL_FRONTEND_URL = "https://frontend-omega-sable-15.vercel.app";

export function getPrimaryFrontendUrl(): string {
  const configured = (process.env.FRONTEND_URL || "").trim();
  const firstOrigin = configured
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .find(Boolean);

  const isLocalhost =
    firstOrigin &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(firstOrigin);

  if (firstOrigin && !(process.env.VERCEL && isLocalhost)) {
    return firstOrigin;
  }

  return process.env.VERCEL
    ? DEFAULT_VERCEL_FRONTEND_URL
    : "http://localhost:3000";
}

function getResendConfig(): { apiKey: string; from: string } {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from =
    (process.env.RESEND_FROM_EMAIL || "").trim() ||
    "Portfolia AI <onboarding@resend.dev>";
  return { apiKey, from };
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY || "").trim());
}

function wrapEmailLayout(params: {
  title: string;
  greeting: string;
  bodyHtml: string;
  footerNote: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;">
            <tr>
              <td>
                <div style="font-size:13px;font-weight:700;color:#4f46e5;letter-spacing:0.04em;text-transform:uppercase;margin-bottom:12px;">
                  Portfolia AI
                </div>
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#0f172a;">
                  ${escapeHtml(params.title)}
                </h1>
                <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
                  ${params.greeting}
                </p>
                ${params.bodyHtml}
                <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#64748b;">
                  ${params.footerNote}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

async function sendViaResend(payload: {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<SendEmailResult> {
  const { apiKey, from } = getResendConfig();
  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured. Set RESEND_API_KEY in backend/.env to send emails."
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
      }),
      signal: controller.signal,
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: string | { message?: string };
    };

    if (!res.ok) {
      const detail =
        data.message ||
        (typeof data.error === "string" ? data.error : data.error?.message) ||
        `Resend API returned HTTP ${res.status}`;
      throw new Error(detail);
    }

    return {
      id: data.id || "sent",
      provider: "resend",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendPasswordResetEmail(
  input: SendPasswordResetEmailInput
): Promise<SendEmailResult> {
  const expiresInMinutes = input.expiresInMinutes ?? 15;
  const resetUrl = `${getPrimaryFrontendUrl()}/forgot-password?token=${encodeURIComponent(
    input.resetToken
  )}`;
  const recipientName = (input.name || "").trim();
  const safeGreeting = recipientName
    ? `Hi ${escapeHtml(recipientName)},`
    : "Hello,";

  const html = wrapEmailLayout({
    title: "Reset your password",
    greeting: safeGreeting,
    bodyHtml: `
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#475569;">
        We received a request to reset your Portfolia AI password. Click the button below to choose a new password. This link and token expire in <strong>${expiresInMinutes} minutes</strong>.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background-color:#0f172a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;">
          Reset Password
        </a>
      </p>
      <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#64748b;">
        Or paste this one-time reset token on the reset screen:
      </p>
      <div style="margin:0 0 4px;padding:12px 14px;background-color:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;color:#0f172a;word-break:break-all;">
        ${escapeHtml(input.resetToken)}
      </div>
    `,
    footerNote:
      "If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.",
  });

  const text = [
    recipientName ? `Hi ${recipientName},` : "Hello,",
    "",
    `We received a request to reset your Portfolia AI password. This link expires in ${expiresInMinutes} minutes:`,
    resetUrl,
    "",
    `Reset token: ${input.resetToken}`,
    "",
    "If you did not request this, you can safely ignore this email.",
  ].join("\n");

  return sendViaResend({
    to: [input.to],
    subject: "Reset your Portfolia AI password",
    html,
    text,
  });
}

export async function sendVerificationEmail(
  input: SendVerificationEmailInput
): Promise<SendEmailResult> {
  const expiresInHours = input.expiresInHours ?? 24;
  const verifyUrl = `${getPrimaryFrontendUrl()}/verify-email?token=${encodeURIComponent(
    input.verifyToken
  )}`;
  const recipientName = (input.name || "").trim();
  const safeGreeting = recipientName
    ? `Hi ${escapeHtml(recipientName)},`
    : "Hello,";

  const html = wrapEmailLayout({
    title: "Verify your email address",
    greeting: safeGreeting,
    bodyHtml: `
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#475569;">
        Welcome to Portfolia AI! Please verify your email address to secure your account and enable recovery &amp; inquiry notifications. This link expires in <strong>${expiresInHours} hours</strong>.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(verifyUrl)}" style="display:inline-block;background-color:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;">
          Verify Email Address
        </a>
      </p>
      <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#64748b;">
        Or paste this verification token on the verification page:
      </p>
      <div style="margin:0 0 4px;padding:12px 14px;background-color:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;color:#0f172a;word-break:break-all;">
        ${escapeHtml(input.verifyToken)}
      </div>
    `,
    footerNote:
      "If you did not create a Portfolia AI account, you can safely ignore this email.",
  });

  const text = [
    recipientName ? `Hi ${recipientName},` : "Hello,",
    "",
    `Welcome to Portfolia AI! Verify your email address within ${expiresInHours} hours:`,
    verifyUrl,
    "",
    `Verification token: ${input.verifyToken}`,
  ].join("\n");

  return sendViaResend({
    to: [input.to],
    subject: "Verify your Portfolia AI email address",
    html,
    text,
  });
}

export async function sendEmailChangeVerification(
  input: SendEmailChangeVerificationInput
): Promise<SendEmailResult> {
  const expiresInMinutes = input.expiresInMinutes ?? 30;
  const confirmUrl = `${getPrimaryFrontendUrl()}/verify-email?mode=change-email&token=${encodeURIComponent(
    input.confirmToken
  )}`;
  const recipientName = (input.name || "").trim();
  const safeGreeting = recipientName
    ? `Hi ${escapeHtml(recipientName)},`
    : "Hello,";

  const html = wrapEmailLayout({
    title: "Confirm your new email address",
    greeting: safeGreeting,
    bodyHtml: `
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#475569;">
        You requested to update your Portfolia AI sign-in email to <strong>${escapeHtml(
          input.toNewEmail
        )}</strong>. Confirm this change within <strong>${expiresInMinutes} minutes</strong>:
      </p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;background-color:#0f172a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;">
          Confirm New Email
        </a>
      </p>
      <div style="margin:0 0 4px;padding:12px 14px;background-color:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;color:#0f172a;word-break:break-all;">
        ${escapeHtml(input.confirmToken)}
      </div>
    `,
    footerNote:
      "If you did not request this email change, do not click the link and review your account security settings.",
  });

  const text = [
    recipientName ? `Hi ${recipientName},` : "Hello,",
    "",
    `Confirm changing your Portfolia AI email to ${input.toNewEmail} (expires in ${expiresInMinutes} minutes):`,
    confirmUrl,
    "",
    `Confirmation token: ${input.confirmToken}`,
  ].join("\n");

  return sendViaResend({
    to: [input.toNewEmail],
    subject: "Confirm your new Portfolia AI email address",
    html,
    text,
  });
}

export async function sendSecurityAlertEmail(
  input: SendSecurityAlertEmailInput
): Promise<SendEmailResult | null> {
  if (!isEmailDeliveryConfigured()) {
    return null;
  }

  const recipientName = (input.name || "").trim();
  const safeGreeting = recipientName
    ? `Hi ${escapeHtml(recipientName)},`
    : "Hello,";

  const html = wrapEmailLayout({
    title: input.eventTitle,
    greeting: safeGreeting,
    bodyHtml: `
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
        ${escapeHtml(input.eventDetails)}
      </p>
      <p style="margin:0 0 4px;">
        <a href="${escapeHtml(
          `${getPrimaryFrontendUrl()}/settings`
        )}" style="display:inline-block;background-color:#0f172a;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:10px;">
          Review Security Settings
        </a>
      </p>
    `,
    footerNote:
      "If you performed this action, no further steps are needed. If you did not, reset your password immediately.",
  });

  const text = [
    recipientName ? `Hi ${recipientName},` : "Hello,",
    "",
    input.eventTitle,
    input.eventDetails,
    "",
    `Review security settings: ${getPrimaryFrontendUrl()}/settings`,
  ].join("\n");

  try {
    return await sendViaResend({
      to: [input.to],
      subject: `Portfolia AI Security Alert: ${input.eventTitle}`,
      html,
      text,
    });
  } catch (err) {
    console.warn("[EmailService] Best-effort security alert failed:", err);
    return null;
  }
}

export async function sendPortfolioContactEmail(
  input: SendPortfolioContactEmailInput
): Promise<SendEmailResult> {
  const portfolioUrl = `${getPrimaryFrontendUrl()}/p/${encodeURIComponent(
    input.portfolioSlug
  )}`;
  const ownerGreeting = input.ownerName?.trim()
    ? `Hi ${escapeHtml(input.ownerName.trim())},`
    : "Hello,";

  const html = wrapEmailLayout({
    title: `New inquiry on ${input.portfolioTitle}`,
    greeting: ownerGreeting,
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
        Someone sent you a message through your published portfolio (<a href="${escapeHtml(
          portfolioUrl
        )}" style="color:#4f46e5;">/p/${escapeHtml(input.portfolioSlug)}</a>):
      </p>
      <div style="margin:0 0 16px;padding:14px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:13px;line-height:1.6;color:#0f172a;">
        <div><strong>From:</strong> ${escapeHtml(input.senderName)} (${escapeHtml(
      input.senderEmail
    )})</div>
        <div><strong>Subject:</strong> ${escapeHtml(input.subject)}</div>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:10px 0;" />
        <div style="white-space:pre-wrap;">${escapeHtml(input.message)}</div>
      </div>
    `,
    footerNote:
      "You can reply directly to this email to respond to the sender. Your private email address was not exposed on your public portfolio.",
  });

  const text = [
    `New message on your Portfolia AI portfolio (${portfolioUrl})`,
    "",
    `From: ${input.senderName} <${input.senderEmail}>`,
    `Subject: ${input.subject}`,
    "",
    input.message,
  ].join("\n");

  return sendViaResend({
    to: [input.toOwnerEmail],
    subject: `[Portfolia AI] ${input.subject} — from ${input.senderName}`,
    html,
    text,
    replyTo: input.senderEmail,
  });
}
