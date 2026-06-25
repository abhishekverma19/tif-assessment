import {
  Permission,
  PermissionKey,
  ResourceGroup,
  Resource,
} from "@/types";

// Re-export types so consumers can import from @/lib/permissions
export type { PermissionKey, Permission, ResourceGroup, Resource };

// ─── Full Permission Matrix ────────────────────────────────────────────────────

export const PERMISSION_MATRIX: ResourceGroup[] = [
  {
    resource: "projects",
    label: "Projects",
    permissions: [
      { id: "projects:view", resource: "projects", action: "view", label: "View" },
      { id: "projects:create", resource: "projects", action: "create", label: "Create" },
      { id: "projects:edit", resource: "projects", action: "edit", label: "Edit" },
      { id: "projects:delete", resource: "projects", action: "delete", label: "Delete" },
      { id: "projects:archive", resource: "projects", action: "archive", label: "Archive" },
    ],
  },
  {
    resource: "tasks",
    label: "Tasks",
    permissions: [
      { id: "tasks:view", resource: "tasks", action: "view", label: "View" },
      { id: "tasks:create", resource: "tasks", action: "create", label: "Create" },
      { id: "tasks:edit", resource: "tasks", action: "edit", label: "Edit" },
      { id: "tasks:delete", resource: "tasks", action: "delete", label: "Delete" },
      { id: "tasks:assign", resource: "tasks", action: "assign", label: "Assign" },
    ],
  },
  {
    resource: "members",
    label: "Members",
    permissions: [
      { id: "members:view", resource: "members", action: "view", label: "View" },
      { id: "members:invite", resource: "members", action: "invite", label: "Invite" },
      { id: "members:remove", resource: "members", action: "remove", label: "Remove" },
      { id: "members:update_role", resource: "members", action: "update_role", label: "Update Role" },
    ],
  },
  {
    resource: "billing",
    label: "Billing",
    permissions: [
      { id: "billing:view", resource: "billing", action: "view", label: "View" },
      { id: "billing:update", resource: "billing", action: "update", label: "Update" },
      { id: "billing:download_invoices", resource: "billing", action: "download_invoices", label: "Download Invoices" },
    ],
  },
  {
    resource: "settings",
    label: "Settings",
    permissions: [
      { id: "settings:view", resource: "settings", action: "view", label: "View" },
      { id: "settings:update", resource: "settings", action: "update", label: "Update" },
    ],
  },
];

// Flat array of all permissions
export const ALL_PERMISSIONS: Permission[] = PERMISSION_MATRIX.flatMap(
  (g) => g.permissions
);

export const ALL_PERMISSION_KEYS: PermissionKey[] = ALL_PERMISSIONS.map(
  (p) => p.id
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getPermissionsByResource(resource: Resource): Permission[] {
  return PERMISSION_MATRIX.find((g) => g.resource === resource)?.permissions ?? [];
}

export function getPermissionLabel(key: PermissionKey): string {
  const perm = ALL_PERMISSIONS.find((p) => p.id === key);
  if (!perm) return key;
  const group = PERMISSION_MATRIX.find((g) => g.resource === perm.resource);
  return `${group?.label ?? perm.resource} → ${perm.label}`;
}

export function resolveEffectivePermissions(
  rolePermissions: PermissionKey[][]
): PermissionKey[] {
  // UNION strategy: a user gets a permission if ANY of their roles grant it
  const union = new Set<PermissionKey>();
  for (const perms of rolePermissions) {
    for (const p of perms) {
      union.add(p);
    }
  }
  return Array.from(union);
}
