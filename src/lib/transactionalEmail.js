import "server-only";

import { Resend } from "resend";

import { db } from "@/prisma/db";
import { getResendEnv } from "@/lib/env";
import { logServerError } from "@/lib/errors";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendTransactionalEmail({
  to,
  subject,
  heading,
  body,
  action,
  label = "transactional",
}) {
  if (!to || (Array.isArray(to) && to.length === 0)) {
    return { delivered: false, mode: "missing-recipient" };
  }
  const hasResendConfig = Boolean(
    process.env.RESEND_API_KEY &&
      process.env.RESEND_FROM_EMAIL &&
      process.env.RESEND_FROM_EMAIL.includes("@"),
  );
  if (!hasResendConfig && process.env.NODE_ENV !== "test") {
    return { delivered: true, mode: "dev-console" };
  }
  if (!hasResendConfig) {
    return { delivered: false, mode: "test-disabled" };
  }

  const env = getResendEnv();
  const resend = new Resend(env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
    to,
    subject,
    html: emailHtml({ heading, body, action }),
    text: `${heading}\n\n${body}${
      action ? `\n\n${action.label}: ${action.url}` : ""
    }`,
  });
  if (result.error) {
    logServerError(result.error, { action: "sendTransactionalEmail", label });
    return { delivered: false, mode: "resend-error" };
  }
  return { delivered: true, mode: "resend", id: result.data?.id };
}

export async function sendBestEffortEmail(options) {
  try {
    return await sendTransactionalEmail(options);
  } catch (error) {
    logServerError(error, {
      action: "sendBestEffortEmail",
      label: options.label,
    });
    return { delivered: false, mode: "failed" };
  }
}

export async function notificationRecipients() {
  try {
    const users = await db.orm.users.all();
    return [
      ...new Set(
        users
          .filter(
            (user) =>
              user.role === "ADMIN" &&
              user.isActive &&
              typeof user.email === "string" &&
              user.email.trim(),
          )
          .map((user) => user.email.trim().toLowerCase()),
      ),
    ];
  } catch (error) {
    logServerError(error, { action: "notificationRecipients" });
    return [];
  }
}

function emailHtml({ heading, body, action }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#2c2c2c">
      <p style="color:#8b3a3a;font-size:12px;font-weight:700;letter-spacing:1.6px">HEARTS OF JESUS &amp; MARY MINISTRIES</p>
      <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:500">${escapeHtml(heading)}</h1>
      <p style="white-space:pre-line;font-size:15px;line-height:1.65">${escapeHtml(body)}</p>
      ${
        action
          ? `<p style="margin:28px 0"><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 18px;border-radius:7px;background:#8b3a3a;color:#fff;text-decoration:none;font-weight:600">${escapeHtml(action.label)}</a></p>`
          : ""
      }
      <p style="font-size:12px;line-height:1.5;color:#6b7280">This is an automated HJAMM notification.</p>
    </div>
  `;
}

export function emailField(label, value) {
  return `${label}: ${value || "Not provided"}`;
}
