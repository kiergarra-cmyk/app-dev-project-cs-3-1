"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export type ActiveTab = "dashboard" | "logging" | "officials" | "monitoring" | "audit";

export interface SessionUser {
  user_id: number;
  full_name: string;
  username: string;
  age: number;
  gender: "male" | "female";
  role: "Captain" | "Kagawad" | "Secretary" | "Treasurer";
}

interface NavBarProps {
  currentUser: SessionUser | null;
  activeTab?: ActiveTab;
  onSelectTab?: (tab: ActiveTab) => void;
  onLogout?: () => void;
}

const TABS: { id: ActiveTab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "logging", label: "Visitor Logging" },
  { id: "officials", label: "Officials" },
  { id: "monitoring", label: "Monitoring" },
  { id: "audit", label: "Audit Logs" },
];

export default function NavBar({
  currentUser,
  activeTab = "dashboard",
  onSelectTab,
  onLogout,
}: NavBarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleTabClick = (tab: ActiveTab) => {
    if (pathname !== "/") {
      router.push(`/?tab=${tab}`);
      return;
    }
    onSelectTab?.(tab);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-800 text-sm font-bold text-white">
            BRGY
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900 sm:text-base">
              Web-Based Visitor and Official Logging System
            </p>
            <p className="text-xs text-slate-500">Barangay Operations &amp; Reception Portal</p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {TABS.map((tab) => {
            const isActive = pathname === "/" && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? "bg-emerald-800 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-slate-900">{currentUser.full_name}</p>
                <p className="text-[11px] text-emerald-700">{currentUser.role}</p>
              </div>
              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Sign Out
                </button>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Switch Account
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
            >
              Official Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
