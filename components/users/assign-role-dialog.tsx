"use client";

import { useState } from "react";
import { useAssignRole } from "@/hooks/use-users";
import { User, Role } from "@/types";
import { X, Shield, Check } from "lucide-react";

interface Props {
  user: User;
  roles: Role[];
  onClose: () => void;
}

export function AssignRoleDialog({ user, roles, onClose }: Props) {
  const assignRole = useAssignRole(user.id);
  const [selected, setSelected] = useState<string>("");

  const available = roles.filter((r) => !user.roles.includes(r.id));

  const handleAssign = async () => {
    if (!selected) return;
    await assignRole.mutateAsync(selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-xl w-full max-w-md p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-foreground)]">
              Assign Role
            </h2>
            <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
              Adding a role to <span className="font-medium text-[var(--color-foreground)]">{user.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current roles */}
        <div className="mb-4">
          <p className="text-xs font-medium text-[var(--color-muted-foreground)] mb-2">
            Current roles
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {user.roles.map((rid) => (
              <span
                key={rid}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--color-primary)]/15 text-[var(--color-primary)] border border-[var(--color-primary)]/20"
              >
                {roles.find((r) => r.id === rid)?.name ?? rid}
              </span>
            ))}
          </div>
        </div>

        {/* Available roles */}
        <div className="space-y-2 mb-5">
          <p className="text-xs font-medium text-[var(--color-muted-foreground)]">
            Available roles
          </p>
          {available.length === 0 ? (
            <p className="text-xs text-[var(--color-muted-foreground)] text-center py-4">
              All roles already assigned.
            </p>
          ) : (
            available.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelected(role.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  selected === role.id
                    ? "border-[var(--color-primary)]/60 bg-[var(--color-primary)]/10"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30 bg-[var(--color-accent)]/50"
                }`}
              >
                <div className={`p-1.5 rounded-md ${selected === role.id ? "bg-[var(--color-primary)]/20" : "bg-[var(--color-accent)]"}`}>
                  <Shield className={`w-3.5 h-3.5 ${selected === role.id ? "text-[var(--color-primary)]" : "text-[var(--color-muted-foreground)]"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-foreground)]">{role.name}</p>
                  <p className="text-xs text-[var(--color-muted-foreground)] truncate">{role.description}</p>
                </div>
                {selected === role.id && (
                  <Check className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                )}
              </button>
            ))
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-accent)] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selected || assignRole.isPending}
            className="flex-1 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {assignRole.isPending ? "Assigning..." : "Assign Role"}
          </button>
        </div>
      </div>
    </div>
  );
}
