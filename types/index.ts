// ─── Permission Types ──────────────────────────────────────────────────────────

export type Resource =
  | "projects"
  | "tasks"
  | "members"
  | "billing"
  | "settings";

export type ProjectAction = "view" | "create" | "edit" | "delete" | "archive";
export type TaskAction = "view" | "create" | "edit" | "delete" | "assign";
export type MemberAction = "view" | "invite" | "remove" | "update_role";
export type BillingAction = "view" | "update" | "download_invoices";
export type SettingsAction = "view" | "update";

export type Action =
  | ProjectAction
  | TaskAction
  | MemberAction
  | BillingAction
  | SettingsAction;

// A permission key like "projects:view"
export type PermissionKey = `${Resource}:${string}`;

export interface Permission {
  id: PermissionKey;
  resource: Resource;
  action: string;
  label: string;
}

export interface ResourceGroup {
  resource: Resource;
  label: string;
  permissions: Permission[];
}

// ─── Role Types ────────────────────────────────────────────────────────────────

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: PermissionKey[];
  isSystem: boolean; // system roles can't be deleted
  createdAt: string;
  updatedAt: string;
}

// ─── User Types ────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  roles: string[]; // role IDs
  createdAt: string;
  updatedAt: string;
}

// ─── Audit Log ────────────────────────────────────────────────────────────────

export type AuditAction =
  | "role_created"
  | "role_updated"
  | "role_deleted"
  | "role_assigned"
  | "role_removed"
  | "user_updated";

export interface AuditLog {
  id: string;
  action: AuditAction;
  actorId: string;
  actorName: string;
  targetId: string;
  targetName: string;
  details: string;
  timestamp: string;
}

// ─── API Response Types ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: string;
}

// ─── Dashboard Types ───────────────────────────────────────────────────────────

export interface DashboardStats {
  totalUsers: number;
  totalRoles: number;
  totalPermissions: number;
  usersWithMultipleRoles: number;
}
