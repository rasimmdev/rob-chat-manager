/**
 * Health check endpoint for monitoring.
 */

import type { Env } from "@core/types.js";

export async function handleHealth(env: Env): Promise<Response> {
  const checks = {
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "2.0.0",
    services: {
      kv: "unknown",
      telegram: "unknown",
    },
  };

  // Check KV
  try {
    await env.BOT_KV.put("health:check", "ok", { expirationTtl: 60 });
    const val = await env.BOT_KV.get("health:check");
    checks.services.kv = val === "ok" ? "healthy" : "degraded";
  } catch {
    checks.services.kv = "unhealthy";
  }

  // Check Telegram API (just verify token format)
  try {
    if (env.BOT_TOKEN && env.BOT_TOKEN.includes(":")) {
      checks.services.telegram = "configured";
    } else {
      checks.services.telegram = "misconfigured";
    }
  } catch {
    checks.services.telegram = "unhealthy";
  }

  const allHealthy = Object.values(checks.services).every(
    (s) => s === "healthy" || s === "configured",
  );
  checks.status = allHealthy ? "ok" : "degraded";

  return Response.json(checks, {
    status: allHealthy ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
