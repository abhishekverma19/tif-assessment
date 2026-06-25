"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useUsers } from "@/hooks/use-users";
import { useRoles } from "@/hooks/use-roles";
import { AssignRoleDialog } from "@/components/users/assign-role-dialog";
import { PermissionPreviewDrawer } from "@/components/users/permission-preview-drawer";
import { useRemoveRole } from "@/hooks/use-users";
import Link from "next/link";
import { Search, Eye, UserPlus, X, ChevronLeft, ChevronRight } from "lucide-react";
import { User } from "@/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;

export default function UsersPage() {
  const { data, isLoading } = useUsers();
  const { data: rolesData } = useRoles();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [assignTarget, setAssignTarget] = useState<User | null>(null);
  const [previewTarget, setPreviewTarget] = useState<User | null>(null);

  const roles = rolesData?.data ?? [];
  const allUsers = data?.data ?? [];

  const filtered = allUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AppShell
      title="Users"
      description="Manage team members and their role assignments."
    >
      {/* Search bar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all"
          />
        </div>
        <span className="text-xs text-[var(--color-muted-foreground)]">
          {filtered.length} user{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              {["Name", "Email", "Roles", "Permissions", "Actions"].map((h) => (
                <th
                  key={h}
                  className="text-left px-5 py-3 text-xs font-medium text-[var(--color-muted-foreground)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 bg-[var(--color-accent)] rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              : paginated.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    roles={roles}
                    onAssign={() => setAssignTarget(user)}
                    onPreview={() => setPreviewTarget(user)}
                  />
                ))}
          </tbody>
        </table>

        {!isLoading && filtered.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-[var(--color-muted-foreground)]">No users found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1.5 rounded-md border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] disabled:opacity-40 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-[var(--color-muted-foreground)]">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1.5 rounded-md border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] disabled:opacity-40 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Dialogs */}
      {assignTarget && (
        <AssignRoleDialog
          user={assignTarget}
          roles={roles}
          onClose={() => setAssignTarget(null)}
        />
      )}
      {previewTarget && (
        <PermissionPreviewDrawer
          user={previewTarget}
          onClose={() => setPreviewTarget(null)}
        />
      )}
    </AppShell>
  );
}

function UserRow({
  user,
  roles,
  onAssign,
  onPreview,
}: {
  user: User;
  roles: import("@/types").Role[];
  onAssign: () => void;
  onPreview: () => void;
}) {
  const removeRole = useRemoveRole(user.id);
  const userRoles = roles.filter((r) => user.roles.includes(r.id));
  const totalPermissions = new Set(userRoles.flatMap((r) => r.permissions)).size;

  return (
    <tr className="hover:bg-[var(--color-accent)]/50 transition-colors group">
      <td className="px-5 py-3.5">
        <Link href={`/users/${user.id}`} className="flex items-center gap-2.5 hover:underline">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ background: "linear-gradient(135deg, hsl(250 91% 66%), hsl(280 91% 70%))" }}
          >
            {user.avatar ?? user.name[0]}
          </div>
          <span className="font-medium text-[var(--color-foreground)]">{user.name}</span>
        </Link>
      </td>
      <td className="px-5 py-3.5 text-[var(--color-muted-foreground)] text-xs">{user.email}</td>
      <td className="px-5 py-3.5">
        <div className="flex gap-1.5 flex-wrap">
          {userRoles.map((role) => (
            <span
              key={role.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--color-primary)]/15 text-[var(--color-primary)] border border-[var(--color-primary)]/20"
            >
              {role.name}
              {!role.isSystem && user.roles.length > 1 && (
                <button
                  onClick={() => removeRole.mutate(role.id)}
                  className="ml-0.5 hover:text-[var(--color-destructive)] transition-colors"
                  title="Remove role"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
              {role.isSystem && user.roles.length > 1 && (
                <button
                  onClick={() => removeRole.mutate(role.id)}
                  className="ml-0.5 hover:text-[var(--color-destructive)] transition-colors"
                  title="Remove role"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </span>
          ))}
        </div>
      </td>
      <td className="px-5 py-3.5">
        <span className="text-xs text-[var(--color-muted-foreground)]">
          {totalPermissions} active
        </span>
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link
            href={`/users/${user.id}`}
            className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-all"
            title="View user"
          >
            <Eye className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={onAssign}
            className="p-1.5 rounded-md hover:bg-[var(--color-primary)]/10 text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-all"
            title="Assign role"
          >
            <UserPlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onPreview}
            className="p-1.5 rounded-md hover:bg-[var(--color-accent)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-all"
            title="Preview permissions"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
