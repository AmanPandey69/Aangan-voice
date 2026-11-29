import { cache } from "react";
import { cookies } from "next/headers";
import { isFullSession, SESSION_COOKIE } from "@/lib/auth/session";
import { isTestNumber } from "@/lib/phone";
import type { LeadRow } from "@/lib/db/types";

/** True when the visitor came in through the public /demo link (read-only). */
export const isGuest = cache(async () => !isFullSession((await cookies()).get(SESSION_COOKIE)?.value));

/** In the public demo, hide test calls and hang-ups that never became a lead. Nothing is deleted. */
export const demoVisible = (l: LeadRow) => !isTestNumber(l.phone) && !/smoke\s*test/i.test(l.name ?? "") && l.verdict != null;

/** Leads to show on a page: everything for the studio, only real leads in the demo. */
export async function visibleLeads(leads: LeadRow[]): Promise<LeadRow[]> {
  return (await isGuest()) ? leads.filter(demoVisible) : leads;
}
