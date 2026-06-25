"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useRoles } from "@/hooks/use-roles";
import { PERMISSION_MATRIX, PermissionKey } from "@/lib/permissions";
import { CheckCircle2, XCircle } from "lucide-react";

export default function PermissionsPage() {
  const { data: rolesData } = useRoles();
  const roles = rolesData?.data ?? [];

  return (
    <AppShell
      title="Permissions"
      description="Read-only view of the complete permission matrix across all roles."
    >
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            {/* Sticky header */}
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="sticky left-0 bg-[var(--color-card)] text-left px-5 py-3 font-medium text-[var(--color-muted-foreground)] w-40 border-r border-[var(--color-border)]">
                  Permission
                </th>
                {roles.map((role) => (
                  <th
                    key={role.id}
                    className="px-4 py-3 font-medium text-[var(--color-foreground)] text-center whitespace-nowrap min-w-[100px]"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span>{role.name}</span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)] font-normal">
                        {role.permissions.length} perms
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_MATRIX.map((group) => (
                <>
                  {/* Group header row */}
                  <tr key={`group-${group.resource}`} className="bg-[var(--color-accent)]/60">
                    <td
                      colSpan={roles.length + 1}
                      className="px-5 py-2 text-xs font-semibold text-[var(--color-foreground)] uppercase tracking-wider border-b border-[var(--color-border)]"
                    >
                      {group.label}
                    </td>
                  </tr>
                  {/* Permission rows */}
                  {group.permissions.map((perm) => (
                    <tr
                      key={perm.id}
                      className="border-b border-[var(--color-border)] hover:bg-[var(--color-accent)]/30 transition-colors"
                    >
                      <td className="sticky left-0 bg-[var(--color-card)] px-5 py-2.5 text-[var(--color-muted-foreground)] border-r border-[var(--color-border)]">
                        {perm.label}
                      </td>
                      {roles.map((role) => {
                        const has = role.permissions.includes(perm.id as PermissionKey);
                        return (
                          <td key={role.id} className="px-4 py-2.5 text-center">
                            {has ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] mx-auto" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[var(--color-border)] mx-auto" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4">
        <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success)]" />
          Permission granted
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)]">
          <XCircle className="w-3.5 h-3.5 text-[var(--color-border)]" />
          Not granted
        </div>
      </div>
    </AppShell>
  );
}
