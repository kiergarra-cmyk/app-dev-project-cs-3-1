"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookUser, CalendarDays, Users, ScrollText, LogOut, Landmark } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/visitors", label: "Visitor Log", icon: BookUser },
  { href: "/daily", label: "Daily Monitoring", icon: CalendarDays },
  { href: "/officials", label: "Officials / Users", icon: Users },
  { href: "/activity", label: "Activity Log", icon: ScrollText },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-card md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center gap-2 px-5 py-4">
        <Landmark className="h-6 w-6 text-primary" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">Barangay Log</p>
          <p className="text-xs text-muted-foreground">Visitors &amp; Officials</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:flex-1 md:flex-col md:overflow-visible">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith(href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        ))}
      </nav>

      <div className="hidden border-t border-border p-4 md:block">
        <p className="truncate text-sm font-medium">{user?.name}</p>
        <p className="mb-3 text-xs text-muted-foreground">{user?.role}</p>
        <Button variant="outline" size="sm" className="w-full" onClick={logout}>
          <LogOut className="h-4 w-4" /> Log out
        </Button>
      </div>
    </aside>
  );
}
