import { env } from "../config/env";
import { logger } from "../config/logger";

const PRIVATE_IP_PATTERNS = [/^127\./, /^::1$/, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[0-1])\./];

function isPrivateIp(ip: string): boolean {
  return PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(ip));
}

/**
 * Resolves a country name from an IP address using the free ip-api.com service.
 * Falls back to "Unknown" for local/private IPs (localhost dev) or on any failure,
 * so the redirect path never blocks on a flaky third-party API.
 */
export async function resolveCountry(ip: string): Promise<string> {
  const cleanIp = ip.replace("::ffff:", "");

  if (!cleanIp || isPrivateIp(cleanIp)) {
    return "Unknown (local)";
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);

    const response = await fetch(`${env.geoApiUrl}/${cleanIp}?fields=status,country`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) return "Unknown";

    const data = (await response.json()) as { status: string; country?: string };
    if (data.status === "success" && data.country) return data.country;
    return "Unknown";
  } catch (err) {
    logger.warn({ err }, "Geo lookup failed, defaulting to Unknown");
    return "Unknown";
  }
}
