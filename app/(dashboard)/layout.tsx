import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { isFullSession, isValidSession, SESSION_COOKIE } from "@/lib/auth/session";
import { adapterModes, services } from "@/lib/container";
import { FX } from "@/app/fx/fx";
import { NavLinks } from "@/app/fx/nav";
import { CommandPalette, PaletteTrigger, type PaletteItem } from "@/app/fx/palette";
import { displayPhone } from "@/lib/phone";
import { visibleLeads } from "@/lib/auth/guest";
import { Logo } from "@/app/logo";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!isValidSession(session)) redirect("/login");
  const guest = !isFullSession(session);
  const s = services();
  const modes = adapterModes(s);
  const mocks = Object.entries(modes).filter(([, v]) => v === "mock" || v === "memory").map(([k]) => k);
  const items: PaletteItem[] = (await visibleLeads(await s.repo.listLeads({ limit: 300 }))).map((l) => ({
    id: l.id, name: l.name ?? "Unknown caller", phone: displayPhone(l.phone), locality: l.locality ?? "", verdict: l.verdict,
  }));
  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/today" className="brand"><Logo /><span className="wordmark">Aangan</span><span className="wordmark-sub">Studio</span></Link>
        <nav>
          <NavLinks />
          <PaletteTrigger />
          <form action="/api/auth/logout" method="post"><button className="link">{guest ? "Exit demo" : "Sign out"}</button></form>
        </nav>
      </header>
      {guest && (
        <div className="demo-banner">
          <span><b>Aangan</b> is an AI receptionist for interior design studios: it answers calls, qualifies leads, books consultations and briefs the designer. Every lead below came from a real AI call. <i>Read-only demo.</i></span>
          <a href="https://aangan-call.vercel.app/" target="_blank" rel="noreferrer">Talk to the AI agent →</a>
        </div>
      )}
      {mocks.length > 0 && <div className="banner">Mock mode for: {mocks.join(", ")}. Data and messages are not real.</div>}
      <main className="content">{children}</main>
      <FX />
      <CommandPalette items={items} />
    </div>
  );
}
