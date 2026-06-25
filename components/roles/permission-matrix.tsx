"use client";

import { PERMISSION_MATRIX } from "@/lib/permissions";
import { PermissionKey } from "@/lib/permissions";
import { cn } from "@/lib/utils";

interface PermissionMatrixProps {
  selectedPermissions: PermissionKey[];
  onChange: (permissions: PermissionKey[]) => void;
  readOnly?: boolean;
}

export function PermissionMatrix({
  selectedPermissions,
  onChange,
  readOnly = false,
}: PermissionMatrixProps) {
  const toggle = (key: PermissionKey) => {
    if (readOnly) return;
    if (selectedPermissions.includes(key)) {
      onChange(selectedPermissions.filter((p) => p !== key));
    } else {
      onChange([...selectedPermissions, key]);
    }
  };

  const toggleGroup = (keys: PermissionKey[]) => {
    if (readOnly) return;
    const allSelected = keys.every((k) => selectedPermissions.includes(k));
    if (allSelected) {
      onChange(selectedPermissions.filter((p) => !keys.includes(p)));
    } else {
      const newPerms = new Set([...selectedPermissions, ...keys]);
      onChange(Array.from(newPerms));
    }
  };

  return (
    <div className="space-y-2">
      {PERMISSION_MATRIX.map((group) => {
        const groupKeys = group.permissions.map((p) => p.id as PermissionKey);
        const allSelected = groupKeys.every((k) => selectedPermissions.includes(k));
        const someSelected = groupKeys.some((k) => selectedPermissions.includes(k));

        return (
          <div key={group.resource} className="border border-[var(--color-border)] rounded-xl overflow-hidden">
            {/* Group header */}
            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3 bg-[var(--color-accent)]/60",
                !readOnly && "cursor-pointer hover:bg-[var(--color-accent)] transition-colors"
              )}
              onClick={() => !readOnly && toggleGroup(groupKeys)}
            >
              {!readOnly && (
                <div
                  className={cn(
                    "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all",
                    allSelected
                      ? "bg-[var(--color-primary)] border-[var(--color-primary)]"
                      : someSelected
                      ? "bg-[var(--color-primary)]/40 border-[var(--color-primary)]/60"
                      : "border-[var(--color-border)] bg-transparent"
                  )}
                >
                  {(allSelected || someSelected) && (
                    <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-white">
                      {allSelected ? (
                        <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                      ) : (
                        <line x1="2" y1="5" x2="8" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      )}
                    </svg>
                  )}
                </div>
              )}
              <span className="text-sm font-semibold text-[var(--color-foreground)]">
                {group.label}
              </span>
              <span className="ml-auto text-xs text-[var(--color-muted-foreground)]">
                {groupKeys.filter((k) => selectedPermissions.includes(k)).length} / {groupKeys.length}
              </span>
            </div>

            {/* Permission rows */}
            <div className="divide-y divide-[var(--color-border)]">
              {group.permissions.map((perm) => {
                const key = perm.id as PermissionKey;
                const isSelected = selectedPermissions.includes(key);

                return (
                  <div
                    key={perm.id}
                    onClick={() => toggle(key)}
                    className={cn(
                      "matrix-cell flex items-center gap-3 px-4 py-2.5",
                      !readOnly && "cursor-pointer",
                      isSelected && !readOnly ? "bg-[var(--color-primary)]/5" : ""
                    )}
                  >
                    {!readOnly && (
                      <div
                        className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all",
                          isSelected
                            ? "bg-[var(--color-primary)] border-[var(--color-primary)]"
                            : "border-[var(--color-border)] bg-transparent"
                        )}
                      >
                        {isSelected && (
                          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-white">
                            <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                          </svg>
                        )}
                      </div>
                    )}
                    {readOnly && (
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full shrink-0",
                          isSelected ? "bg-[var(--color-success)]" : "bg-[var(--color-border)]"
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "text-sm transition-colors",
                        isSelected
                          ? "text-[var(--color-foreground)] font-medium"
                          : "text-[var(--color-muted-foreground)]"
                      )}
                    >
                      {perm.label}
                    </span>
                    <span className="ml-auto text-[10px] font-mono text-[var(--color-muted-foreground)] opacity-50">
                      {perm.id}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
