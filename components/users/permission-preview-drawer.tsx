"use client";

import { useEffectivePermissions } from "@/hooks/use-users";
import { useRoles } from "@/hooks/use-roles";
import { User } from "@/types";
import { PermissionKey, PERMISSION_MATRIX } from "@/lib/permissions";
import { X, CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface Props {
  user: User;
  onClose: () => void;
}

export function PermissionPreviewDrawer({ user, onClose }: Props) {
  const { data: effectiveData, isLoading } = useEffectivePermissions(user.id);
  const { data: rolesData } = useRoles();

  const effectivePermissions: PermissionKey[] =
    effectiveData?.data?.effectivePermissions ?? [];
  const roles = rolesData?.data ?? [];
  const assignedRoles = roles.filter((r) => user.roles.includes(r.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-sm h-full glass border-l border-[var(--color-border)] shadow-2xl flex flex-col animate-slide-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--color-border)] shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-foreground)]">
              Permission Preview
            </h2>
            <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
              {user.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role chips */}
        <div className="px-5 py-3 border-b border-[var(--color-border)] shrink-0">
          <p className="text-[10px] font-medium text-[var(--color-muted-foreground)] uppercase tracking-wider mb-2">
            Roles (Union Strategy)
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {assignedRoles.map((role) => (
              <span
                key={role.id}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--color-primary)]/15 text-[var(--color-primary)] border border-[var(--color-primary)]/20"
              >
                {role.name}
              </span>
            ))}
          </div>
        </div>

        {/* Permissions */}
        <div className="flex-1 overflow-auto p-5 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--color-muted-foreground)]" />
            </div>
          ) : (
            PERMISSION_MATRIX.map((group) => (
              <div key={group.resource}>
                <p className="text-[10px] font-medium text-[var(--color-muted-foreground)] uppercase tracking-wider mb-2">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.permissions.map((perm) => {
                    const has = effectivePermissions.includes(perm.id as PermissionKey);
                    return (
                      <div
                        key={perm.id}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs ${
                          has
                            ? "text-[var(--color-success)]"
                            : "text-[var(--color-muted-foreground)] opacity-50"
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
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] shrink-0">
          <p className="text-[10px] text-[var(--color-muted-foreground)] text-center">
            {effectivePermissions.length} of 19 permissions active
          </p>
        </div>
      </div>
    </div>
  );
}
