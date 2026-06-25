"use client";

import { use } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useUsers, useEffectivePermissions, useRemoveRole } from "@/hooks/use-users";
import { useRoles } from "@/hooks/use-roles";
import { PERMISSION_MATRIX } from "@/lib/permissions";
import { CheckCircle2, XCircle, ArrowLeft, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AssignRoleDialog } from "@/components/users/assign-role-dialog";
import { User } from "@/types";
import { PermissionKey } from "@/lib/permissions";

export default function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: usersData, isLoading } = useUsers();
  const { data: rolesData } = useRoles();
  const { data: effectiveData } = useEffectivePermissions(id);
  const removeRole = useRemoveRole(id);
  const [showAssign, setShowAssign] = useState(false);

  const user = usersData?.data.find((u) => u.id === id);
  const roles = rolesData?.data ?? [];
  const effectivePermissions: PermissionKey[] =
    effectiveData?.data?.effectivePermissions ?? [];

  if (isLoading) {
    return (
      <AppShell title="User Details">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-5 h-24 animate-pulse" />
          ))}
        </div>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell title="User Not Found">
        <div className="text-center py-12">
          <p className="text-[var(--color-muted-foreground)]">User not found.</p>
          <Link href="/users" className="text-sm text-[var(--color-primary)] hover:underline mt-2 inline-block">
            ← Back to users
          </Link>
        </div>
      </AppShell>
    );
  }

  const assignedRoles = roles.filter((r) => user.roles.includes(r.id));

  return (
    <AppShell title={user.name} description={user.email}>
      <div className="max-w-3xl space-y-5">
        {/* Back */}
        <Link
          href="/users"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Users
        </Link>

        {/* Profile Card */}
        <div className="glass rounded-xl p-6 flex items-center gap-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
            style={{
              background: "linear-gradient(135deg, hsl(250 91% 66%), hsl(280 91% 70%))",
            }}
          >
            {user.avatar ?? user.name[0]}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[var(--color-foreground)]">{user.name}</h2>
            <p className="text-sm text-[var(--color-muted-foreground)]">{user.email}</p>
            <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
              Member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          </div>
          <button
            onClick={() => setShowAssign(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-primary)]/40 text-[var(--color-primary)] text-xs font-medium hover:bg-[var(--color-primary)]/10 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Assign Role
          </button>
        </div>

        {/* Assigned Roles */}
        <div className="glass rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[var(--color-foreground)] mb-3">
            Assigned Roles ({assignedRoles.length})
          </h3>
          <div className="flex gap-2 flex-wrap">
            {assignedRoles.map((role) => (
              <div
                key={role.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-accent)]/50"
              >
                <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
                <span className="text-sm font-medium text-[var(--color-foreground)]">{role.name}</span>
                <span className="text-xs text-[var(--color-muted-foreground)]">
                  {role.permissions.length} perms
                </span>
                {user.roles.length > 1 && (
                  <button
                    onClick={() => removeRole.mutate(role.id)}
                    className="ml-1 p-0.5 rounded text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] transition-colors"
                    title="Remove role"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {assignedRoles.length === 0 && (
            <p className="text-xs text-[var(--color-muted-foreground)]">No roles assigned.</p>
          )}
        </div>

        {/* Effective Permissions Matrix */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
              Effective Permissions
            </h3>
            <span className="text-xs text-[var(--color-muted-foreground)]">
              {effectivePermissions.length} / 19 permissions active
            </span>
          </div>
          <div className="space-y-4">
            {PERMISSION_MATRIX.map((group) => (
              <div key={group.resource}>
                <p className="text-xs font-medium text-[var(--color-muted-foreground)] uppercase tracking-wider mb-2">
                  {group.label}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {group.permissions.map((perm) => {
                    const has = effectivePermissions.includes(perm.id as PermissionKey);
                    return (
                      <div
                        key={perm.id}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                          has
                            ? "bg-[var(--color-success)]/10 text-[var(--color-success)] border border-[var(--color-success)]/20"
                            : "bg-[var(--color-accent)] text-[var(--color-muted-foreground)] border border-[var(--color-border)] opacity-50"
                        }`}
                      >
                        {has ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <XCircle className="w-3 h-3 shrink-0" />
                        )}
                        {perm.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showAssign && (
        <AssignRoleDialog
          user={user}
          roles={roles}
          onClose={() => setShowAssign(false)}
        />
      )}
    </AppShell>
  );
}
