"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  users: "Users",
  roles: "Roles",
  permissions: "Permissions",
  settings: "Settings",
  new: "New Role",
  edit: "Edit Role",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    const isLast = i === segments.length - 1;
    const label = routeLabels[seg] ?? seg;
    return { href, label, isLast };
  });

  if (crumbs.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-xs text-[var(--color-muted-foreground)]"
    >
      <Link href="/dashboard" className="hover:text-[var(--color-foreground)] transition-colors">
        <Home className="w-3 h-3" />
      </Link>
      {crumbs.map(({ href, label, isLast }) => (
        <span key={href} className="flex items-center gap-1">
          <ChevronRight className="w-3 h-3 opacity-50" />
          {isLast ? (
            <span className="text-[var(--color-foreground)] font-medium">{label}</span>
          ) : (
            <Link href={href} className="hover:text-[var(--color-foreground)] transition-colors">
              {label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
