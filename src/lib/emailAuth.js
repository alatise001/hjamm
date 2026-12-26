import "server-only";

import { Resend } from "resend";

import { getResendEnv } from "@/lib/env";
import { databaseError, logServerError } from "@/lib/errors";

export async function sendAuthEmail({ to, link, label = "auth email" }) {
  const hasResendConfig = Boolean(
    process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL &&
      process.env.RESEND_FROM_EMAIL.includes("@"),
  );
  if (!hasResendConfig && process.env.NODE_ENV !== "test") {
    console.log(`[auth email] ${label}\n${link}`);
    return { delivered: true, mode: "dev-console" };
  }
  if (!hasResendConfig) {
    return { delivered: false, mode: "test-disabled" };
  }

  const env = getResendEnv();
  const subject =
    label === "dashboard invitation"
      ? "Set up your HJAMM admin account"
      : "Reset your HJAMM admin password";
  const resend = new Resend(env.RESEND_API_KEY);
  try {
    const result = await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to,
      subject,
      html: authEmailHtml({ link, label }),
      text: `${subject}\n\nOpen this secure link: ${link}\n\nIf you did not request this email, you can ignore it.`,
    });
    if (result.error) {
      throw result.error;
    }
    return { delivered: true, mode: "resend", id: result.data?.id };
  } catch (error) {
    logServerError(error, { action: "sendAuthEmail", label });
    throw databaseError();
  }
}

function authEmailHtml({ link, label }) {
  const action =
    label === "dashboard invitation"
      ? "Set up your HJAMM admin account"
      : "Reset your password";
  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#2c2c2c">
      <p style="color:#8b3a3a;font-size:12px;font-weight:700;letter-spacing:1.6px">HJAMM ADMIN</p>
      <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:500">${action}</h1>
      <p style="font-size:15px;line-height:1.6">
        Use the secure button below to continue. This link is single-use and expires soon.
      </p>
      <p style="margin:28px 0">
        <a href="${link}" style="display:inline-block;padding:12px 18px;border-radius:7px;background:#8b3a3a;color:#ffffff;text-decoration:none;font-weight:600">
          ${action}
        </a>
      </p>
      <p style="font-size:13px;line-height:1.6;color:#6b7280">
        If you did not request this email, you can safely ignore it.
      </p>
    </div>
  `;
}