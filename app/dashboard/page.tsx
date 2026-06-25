"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useUsers } from "@/hooks/use-users";
import { useRoles } from "@/hooks/use-roles";
import { useQuery } from "@tanstack/react-query";
import { Users, Shield, Lock, TrendingUp, Clock, CheckCircle2, XCircle } from "lucide-react";
import { ALL_PERMISSIONS, PERMISSION_MATRIX } from "@/lib/permissions";
import { timeAgo, getInitials } from "@/lib/utils";
import { AuditLog } from "@/types";
import Link from "next/link";

const auditIcons: Record<string, React.ReactNode> = {
  role_assigned: <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success)]" />,
  role_removed: <XCircle className="w-3.5 h-3.5 text-[var(--color-destructive)]" />,
  role_created: <Shield className="w-3.5 h-3.5 text-[var(--color-primary)]" />,
  role_updated: <Shield className="w-3.5 h-3.5 text-[var(--color-warning)]" />,
  role_deleted: <XCircle className="w-3.5 h-3.5 text-[var(--color-destructive)]" />,
};

export default function DashboardPage() {
  const { data: usersData } = useUsers();
  const { data: rolesData } = useRoles();
  const { data: auditData } = useQuery<{ data: AuditLog[] }>({
    queryKey: ["audit-logs"],
    queryFn: () => fetch("/api/audit-logs").then((r) => r.json()),
  });

  const users = usersData?.data ?? [];
  const roles = rolesData?.data ?? [];
  const logs = auditData?.data ?? [];
  const usersWithMultipleRoles = users.filter((u) => u.roles.length > 1).length;

  const stats = [
    { label: "Total Users", value: users.length, icon: Users, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-500/10" },
    { label: "Total Roles", value: roles.length, icon: Shield, color: "text-[var(--color-primary)]", bg: "bg-[var(--color-primary)]/8" },
    { label: "Total Permissions", value: ALL_PERMISSIONS.length, icon: Lock, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
    { label: "Multi-Role Users", value: usersWithMultipleRoles, icon: TrendingUp, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-500/10" },
  ];

  const barColors: Record<string, string> = {
    projects: "bg-blue-500",
    tasks: "bg-[var(--color-primary)]",
    members: "bg-emerald-500",
    billing: "bg-amber-500",
    settings: "bg-rose-500",
  };

  return (
    <AppShell title="Dashboard" description="Overview of your team's access control.">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass rounded-xl p-5 flex items-start gap-4 transition-shadow hover:shadow-md">
            <div className={`p-2.5 rounded-xl ${bg} shrink-0`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-foreground)]">{value}</p>
              <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5 font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Permission Distribution */}
        <div className="glass rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[var(--color-foreground)] mb-4">
            Permission Distribution
          </h2>
          <div className="space-y-3.5">
            {PERMISSION_MATRIX.map((group) => {
              const pct = Math.round((group.permissions.length / ALL_PERMISSIONS.length) * 100);
              return (
                <div key={group.resource}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[var(--color-foreground)]">
                      {group.label}
                    </span>
                    <span className="text-[11px] text-[var(--color-muted-foreground)] font-medium tabular-nums">
                      {group.permissions.length} permissions
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--color-muted)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${barColors[group.resource]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-[var(--color-muted-foreground)]" />
            <h2 className="text-sm font-semibold text-[var(--color-foreground)]">
              Recent Activity
            </h2>
          </div>
          <div className="space-y-4">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-3">
                <div className="mt-0.5 p-1.5 rounded-lg bg-[var(--color-muted)] shrink-0">
                  {auditIcons[log.action] ?? <Clock className="w-3.5 h-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[var(--color-foreground)] leading-relaxed font-medium">
                    {log.details}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] text-[var(--color-muted-foreground)] font-medium">
                      {log.actorName}
                    </span>
                    <span className="text-[10px] text-[var(--color-border)]">·</span>
                    <span className="text-[10px] text-[var(--color-muted-foreground)]">
                      {timeAgo(log.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-xs text-[var(--color-muted-foreground)] text-center py-6">
                No activity yet
              </p>
            )}
          </div>
        </div>

        {/* Team Overview */}
        <div className="glass rounded-xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--color-foreground)]">
              Team Members & Roles
            </h2>
            <Link href="/users" className="text-xs text-[var(--color-primary)] hover:underline font-medium">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="text-left py-2.5 pb-3 text-[11px] font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider">User</th>
                  <th className="text-left py-2.5 pb-3 text-[11px] font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider">Email</th>
                  <th className="text-left py-2.5 pb-3 text-[11px] font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider">Roles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[var(--color-muted)]/50 transition-colors">
                    <td className="py-3">
                      <Link href={`/users/${user.id}`} className="flex items-center gap-2.5 hover:underline">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          style={{ background: "linear-gradient(135deg, hsl(252 85% 60%), hsl(280 80% 65%))" }}
                        >
                          {getInitials(user.name)}
                        </div>
                        <span className="text-[13px] font-semibold text-[var(--color-foreground)]">{user.name}</span>
                      </Link>
                    </td>
                    <td className="py-3 text-[12px] text-[var(--color-muted-foreground)]">{user.email}</td>
                    <td className="py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {user.roles.map((roleId) => {
                          const role = roles.find((r) => r.id === roleId);
                          return (
                            <span
                              key={roleId}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/15"
                            >
                              {role?.name ?? roleId}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
