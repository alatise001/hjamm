export class AppError extends Error {
  constructor(code, publicMessage, status = 400, details) {
    super(publicMessage);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class EnvValidationError extends AppError {
  constructor(group, issues) {
    super("ENV_INVALID", `Invalid ${group} environment variables.`, 500, issues);
    this.name = "EnvValidationError";
  }
}

export function unauthorized() {
  return new AppError("UNAUTHORIZED", "You must be signed in.", 401);
}

export function forbidden() {
  return new AppError("FORBIDDEN", "You do not have permission to do that.", 403);
}

export function notFound() {
  return new AppError("NOT_FOUND", "Not found.", 404);
}

export function validationError(message = "Invalid input.") {
  return new AppError("VALIDATION_ERROR", message, 400);
}

export function conflict(message = "This request could not be completed.") {
  return new AppError("CONFLICT", message, 409);
}

export function rateLimited() {
  return new AppError("RATE_LIMITED", "Too many attempts. Try again later.", 429);
}

export function databaseError() {
  return new AppError("DATABASE_ERROR", "Something went wrong. Please try again.", 503);
}

export function isAppError(error) {
  return error instanceof AppError;
}

export function publicError(error) {
  if (isAppError(error)) {
    return { ok: false, message: error.message, code: error.code };
  }

  return { ok: false, message: "Something went wrong. Please try again.", code: "INTERNAL_ERROR" };
}

export function logServerError(error, context = {}) {
  const code = isAppError(error) ? error.code : "INTERNAL_ERROR";
  console.error("[server]", code, error?.name ?? "Error", context);
}

export function logServerWarning(error, context = {}) {
  const code = isAppError(error) ? error.code : "DEPENDENCY_UNAVAILABLE";
  const action = typeof context.action === "string" ? context.action : "dependency";
  const causeCode = error?.cause?.code || error?.code || "UNKNOWN";
  process.stderr.write(`[server] ${code} ${action} ${causeCode}\n`);
}