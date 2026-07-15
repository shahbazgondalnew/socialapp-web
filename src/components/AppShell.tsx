"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const tabs = [
  { href: "/home", label: "Home", icon: HomeIcon },
  { href: "/origin", label: "Origin", icon: OriginIcon },
  { href: "/profile", label: "Profile", icon: ProfileIcon },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-black text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-white/10 bg-black px-4 py-8 md:flex">
        <Link href="/origin" className="mb-10 px-2 font-biski text-2xl tracking-wide">
          <span className="text-lime">O</span>
          <span>rigin Of</span>
        </Link>
        <nav className="flex flex-col gap-2">
          {tabs.map((tab) => {
            const active = pathname === tab.href || (tab.href === "/origin" && pathname.startsWith("/og"));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                  active ? "bg-lime/15 text-lime" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <tab.icon active={active} />
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex min-h-screen flex-1 flex-col md:ml-[250px]">
        <div className="flex-1 pb-20 md:pb-0">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-white/10 bg-black/95 backdrop-blur md:hidden">
        {tabs.map((tab) => {
          const active = pathname === tab.href || (tab.href === "/origin" && pathname.startsWith("/og"));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs ${
                active ? "text-lime" : "text-zinc-500"
              }`}
            >
              <tab.icon active={active} />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        stroke={active ? "#D4FF00" : "#9CA3AF"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OriginIcon({ active }: { active: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={active ? "/icons/ogyellow.png" : "/icons/oggray.png"}
      alt=""
      width={22}
      height={22}
      className="h-[22px] w-[22px] object-contain"
    />
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="3.5" stroke={active ? "#D4FF00" : "#9CA3AF"} strokeWidth="1.6" />
      <path
        d="M5 19.5c1.8-3.2 4.2-4.5 7-4.5s5.2 1.3 7 4.5"
        stroke={active ? "#D4FF00" : "#9CA3AF"}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
