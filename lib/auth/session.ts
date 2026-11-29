import { env, requireSecret } from "@/lib/env";
import { hmacBase64Url, safeEqual } from "@/lib/security/hmac";

export const SESSION_COOKIE = "aangan_session";
export const SESSION_TTL_SECONDS = 12 * 3600;

/** The signing key changes whenever the dashboard password changes, which logs everyone out. */
function key(): string {
  return `${requireSecret(env.ackTokenSecret(), "ACK_TOKEN_SECRET")}:${env.dashboardPassword() ?? ""}`;
}

/** A guest session (from /demo) can view the dashboard but changes nothing. */
export function createSession(now = Date.now(), guest = false): string {
  const exp = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  return `${guest ? "g" : ""}${exp}.${hmacBase64Url(key(), `${guest ? "guest" : "session"}.${exp}`)}`;
}

function parse(value: string | undefined | null, now: number): { guest: boolean } | null {
  if (!value || !env.dashboardPassword()) return null;
  const [raw, sig] = value.split(".");
  if (!raw || !sig) return null;
  const guest = raw.startsWith("g"), exp = guest ? raw.slice(1) : raw;
  if (!/^\d+$/.test(exp) || Number(exp) * 1000 < now) return null;
  return safeEqual(sig, hmacBase64Url(key(), `${guest ? "guest" : "session"}.${exp}`)) ? { guest } : null;
}

export function isValidSession(value: string | undefined | null, now = Date.now()): boolean {
  return parse(value, now) != null;
}

/** True only for a password session: guests can look but not change anything. */
export function isFullSession(value: string | undefined | null, now = Date.now()): boolean {
  return parse(value, now)?.guest === false;
}

export function checkPassword(input: string): boolean {
  const pw = env.dashboardPassword();
  return Boolean(pw) && safeEqual(hmacBase64Url("pw", input), hmacBase64Url("pw", pw!));
}
