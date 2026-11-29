import { NextResponse } from "next/server";
import { createSession, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth/session";

/** Public, read-only demo: opens the real dashboard with no password. Nothing can be changed. */
export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/today", req.url), 303);
  res.cookies.set(SESSION_COOKIE, createSession(Date.now(), true), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
