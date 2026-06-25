"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Shield,
  Lock,
  Settings,
  LogOut,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/users", label: "Users", icon: Users },
  { href: "/roles", label: "Roles", icon: Shield },
  { href: "/permissions", label: "Permissions", icon: Lock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-[240px] min-h-screen border-r border-[var(--color-sidebar-border)] bg-[var(--color-sidebar)] shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-[60px] border-b border-[var(--color-sidebar-border)]">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--color-primary)] shadow-sm">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-[var(--color-foreground)]">
          Workbench
        </span>
        <span className="ml-auto text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20 uppercase">
          RBAC
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-3 space-y-0.5">
        <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-muted-foreground)]/60">
          Menu
        </p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 group",
                isActive
                  ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)] shadow-sm"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-sidebar-accent)]"
              )}
            >
              <Icon
                className={cn(
                  "w-[18px] h-[18px] transition-colors",
                  isActive ? "text-[var(--color-primary)]" : "text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)]"
                )}
                strokeWidth={isActive ? 2 : 1.75}
              />
              {label}
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 ml-auto text-[var(--color-primary)]/60" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user section */}
      <div className="p-3 border-t border-[var(--color-sidebar-border)]">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-[var(--color-sidebar-accent)]/60">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm"
            style={{ background: "linear-gradient(135deg, hsl(252 85% 60%), hsl(280 80% 65%))" }}
          >
            PK
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-[var(--color-foreground)] truncate leading-tight">
              Prem Kumar
            </p>
            <p className="text-[10px] text-[var(--color-muted-foreground)] truncate leading-tight mt-0.5">
              prem@example.com
            </p>
          </div>
          <ThemeToggle />
        </div>
        <Link
          href="/login"
          className="flex items-center gap-3 px-3 py-2 mt-1 rounded-lg text-[13px] font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] hover:bg-[var(--color-destructive)]/8 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Link>
      </div>
    </aside>
  );
}
