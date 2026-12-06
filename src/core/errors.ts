/**
 * Domain errors — typed, catchable, actionable.
 * Each error carries enough context to decide how to handle it.
 */

export class BotError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "BotError";
    // Error.captureStackTrace is Node.js specific, not available in all environments
    // Skip in Cloudflare Workers
  }
}

export class ValidationError extends BotError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "VALIDATION_ERROR", context);
    this.name = "ValidationError";
  }
}

export class PermissionError extends BotError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "PERMISSION_DENIED", context);
    this.name = "PermissionError";
  }
}

export class NotFoundError extends BotError {
  constructor(resource: string, identifier: string | number) {
    super(`${resource} not found: ${identifier}`, "NOT_FOUND", {
      resource,
      identifier,
    });
    this.name = "NotFoundError";
  }
}

export class ConflictError extends BotError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "CONFLICT", context);
    this.name = "ConflictError";
  }
}

export class TelegramApiError extends BotError {
  constructor(
    public readonly method: string,
    public readonly description: string,
    public readonly errorCode: number,
    public readonly parameters?: { retry_after: number },
  ) {
    super(
      `Telegram API error (${method}): ${description}`,
      "TELEGRAM_API_ERROR",
      {
        method,
        description,
        errorCode,
        parameters,
      },
    );
    this.name = "TelegramApiError";
  }

  get isRetryable(): boolean {
    return this.errorCode === 429 || this.errorCode >= 500;
  }

  get retryAfterMs(): number {
    return this.parameters?.retry_after
      ? this.parameters.retry_after * 1000
      : 1000;
  }
}

export class KvError extends BotError {
  constructor(operation: string, key: string, cause?: Error) {
    super(
      `KV ${operation} failed for key "${key}": ${cause?.message ?? "unknown"}`,
      "KV_ERROR",
      {
        operation,
        key,
        cause: cause?.message,
      },
    );
    this.name = "KvError";
    this.cause = cause;
  }
}

export class ConfigurationError extends BotError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "CONFIGURATION_ERROR", context);
    this.name = "ConfigurationError";
  }
}

/** Type guard for BotError */
export function isBotError(error: unknown): error is BotError {
  return error instanceof BotError;
}

/** Extract user-friendly message from any error */
export function getErrorMessage(error: unknown): string {
  if (isBotError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return "Unknown error";
}
