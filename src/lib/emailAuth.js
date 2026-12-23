import "server-only";

export async function sendAuthEmail({ to, link, label = "auth email" }) {
  if (process.env.NODE_ENV === "production") {
    return { delivered: false, mode: "production-disabled" };
  }

  console.log(`[auth email] ${label}\n${link}`);
  return { delivered: true, mode: "dev-console" };
}