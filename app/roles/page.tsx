"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useRoles, useDeleteRole } from "@/hooks/use-roles";
import { useUsers } from "@/hooks/use-users";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { Plus, Edit2, Trash2, Copy, Shield, Lock } from "lucide-react";
import { useState } from "react";
import { Role } from "@/types";
import { toast } from "sonner";

export default function RolesPage() {
  const { data, isLoading } = useRoles();
  const { data: usersData } = useUsers();
  const deleteRole = useDeleteRole();
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const qc = useQueryClient();

  const roles = data?.data ?? [];
  const users = usersData?.data ?? [];

  const getUserCount = (roleId: string) =>
    users.filter((u) => u.roles.includes(roleId)).length;

  const handleDuplicate = async (role: Role) => {
    const res = await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${role.name} (Copy)`,
        description: role.description,
        permissions: role.permissions,
      }),
    });
    if (res.ok) {
      qc.invalidateQueries({ queryKey: ["roles"] });
      toast.success(`Duplicated "${role.name}"`);
    } else {
      const err = await res.json();
      toast.error(err.error);
    }
  };

  return (
    <AppShell
      title="Roles"
      description="Manage custom roles and their permission sets."
      action={
        <Link
          href="/roles/new"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-primary)] text-white text-xs font-medium hover:bg-[var(--color-primary)]/90 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Role
        </Link>
      }
    >
      {/* Role cards grid */}
      <div className="grid gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass rounded-xl h-24 animate-pulse" />
            ))
          : roles.map((role) => (
              <RoleCard
                key={role.id}
                role={role}
                userCount={getUserCount(role.id)}
                onDelete={() => setDeleteTarget(role)}
                onDuplicate={() => handleDuplicate(role)}
              />
            ))}
        {!isLoading && roles.length === 0 && (
          <div className="glass rounded-xl py-12 text-center">
            <Shield className="w-8 h-8 text-[var(--color-muted-foreground)] mx-auto mb-2" />
            <p className="text-sm text-[var(--color-muted-foreground)]">No roles yet.</p>
            <Link
              href="/roles/new"
              className="text-xs text-[var(--color-primary)] hover:underline mt-1 inline-block"
            >
              Create the first role →
            </Link>
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass rounded-xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[var(--color-destructive)]/15">
                <Trash2 className="w-4 h-4 text-[var(--color-destructive)]" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-foreground)]">
                  Delete Role
                </h2>
                <p className="text-xs text-[var(--color-muted-foreground)]">
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--color-muted-foreground)] mb-5">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[var(--color-foreground)]">
                {deleteTarget.name}
              </span>
              ? This will also remove it from all users who have this role.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-accent)] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await deleteRole.mutateAsync(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                disabled={deleteRole.isPending}
                className="flex-1 py-2 rounded-lg bg-[var(--color-destructive)] text-white text-sm font-medium hover:bg-[var(--color-destructive)]/90 disabled:opacity-50 transition-all"
              >
                {deleteRole.isPending ? "Deleting..." : "Delete Role"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function RoleCard({
  role,
  userCount,
  onDelete,
  onDuplicate,
}: {
  role: Role;
  userCount: number;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  return (
    <div className="glass rounded-xl p-5 flex items-center gap-4 hover:border-[var(--color-primary)]/20 transition-all group">
      <div className="p-2.5 rounded-lg bg-[var(--color-primary)]/10 shrink-0">
        <Shield className="w-5 h-5 text-[var(--color-primary)]" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[var(--color-foreground)]">{role.name}</h3>
          {role.isSystem && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-accent)] text-[var(--color-muted-foreground)] border border-[var(--color-border)]">
              System
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--color-muted-foreground)] truncate mt-0.5">
          {role.description}
        </p>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6 shrink-0">
        <div className="text-center">
          <p className="text-sm font-semibold text-[var(--color-foreground)]">{userCount}</p>
          <p className="text-[10px] text-[var(--color-muted-foreground)]">Users</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-[var(--color-foreground)]">{role.permissions.length}</p>
          <p className="text-[10px] text-[var(--color-muted-foreground)]">Permissions</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <Link
          href={`/roles/${role.id}/edit`}
          className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-all"
          title="Edit role"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </Link>
        <button
          onClick={onDuplicate}
          className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-all"
          title="Duplicate role"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
        {!role.isSystem && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-md hover:bg-[var(--color-destructive)]/10 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] transition-all"
            title="Delete role"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
