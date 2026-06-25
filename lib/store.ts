import { Role, PermissionKey } from "@/types";
import { User, AuditLog } from "@/types";
import { v4 as uuidv4 } from "uuid";

// ─── In-Memory Store ─────────────────────────────────────────────────────────

export const rolesStore = new Map<string, Role>();
export const usersStore = new Map<string, User>();
export const auditLogsStore: AuditLog[] = [];

// ─── Seed Data ───────────────────────────────────────────────────────────────

function seedRoles() {
  const now = new Date().toISOString();

  const roles: Role[] = [
    {
      id: "owner",
      name: "Owner",
      description: "Full access to everything. Can manage billing and all settings.",
      permissions: [
        "projects:view","projects:create","projects:edit","projects:delete","projects:archive",
        "tasks:view","tasks:create","tasks:edit","tasks:delete","tasks:assign",
        "members:view","members:invite","members:remove","members:update_role",
        "billing:view","billing:update","billing:download_invoices",
        "settings:view","settings:update",
      ] as PermissionKey[],
      isSystem: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "admin",
      name: "Admin",
      description: "Manages projects, tasks, members and settings. Cannot update billing.",
      permissions: [
        "projects:view","projects:create","projects:edit","projects:delete","projects:archive",
        "tasks:view","tasks:create","tasks:edit","tasks:delete","tasks:assign",
        "members:view","members:invite","members:remove","members:update_role",
        "billing:view",
        "settings:view","settings:update",
      ] as PermissionKey[],
      isSystem: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "member",
      name: "Member",
      description: "Can view, create and edit projects and tasks. Cannot delete or manage billing.",
      permissions: [
        "projects:view","projects:create","projects:edit",
        "tasks:view","tasks:create","tasks:edit","tasks:assign",
        "members:view",
        "settings:view",
      ] as PermissionKey[],
      isSystem: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "viewer",
      name: "Viewer",
      description: "Read-only access across all resources.",
      permissions: [
        "projects:view",
        "tasks:view",
        "members:view",
        "billing:view",
        "settings:view",
      ] as PermissionKey[],
      isSystem: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "contractor",
      name: "Contractor",
      description: "Can view projects, tasks and members. No create, edit or delete access.",
      permissions: [
        "projects:view",
        "tasks:view",
        "members:view",
      ] as PermissionKey[],
      isSystem: false,
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const role of roles) {
    rolesStore.set(role.id, role);
  }
}

function seedUsers() {
  const now = new Date().toISOString();

  const users: User[] = [
    {
      id: "u1",
      name: "Prem Kumar",
      email: "prem@example.com",
      avatar: "PK",
      roles: ["owner"],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "u2",
      name: "Rahul Sharma",
      email: "rahul@example.com",
      avatar: "RS",
      roles: ["admin"],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "u3",
      name: "Priya Singh",
      email: "priya@example.com",
      avatar: "PS",
      roles: ["member", "viewer"], // Two roles — union gives member+viewer perms
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "u4",
      name: "Amit Verma",
      email: "amit@example.com",
      avatar: "AV",
      roles: ["contractor"],
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const user of users) {
    usersStore.set(user.id, user);
  }
}

function seedAuditLogs() {
  const entries: AuditLog[] = [
    {
      id: uuidv4(),
      action: "role_assigned",
      actorId: "u1",
      actorName: "Prem Kumar",
      targetId: "u3",
      targetName: "Priya Singh",
      details: "Assigned role 'Viewer' to Priya Singh",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
    {
      id: uuidv4(),
      action: "role_created",
      actorId: "u1",
      actorName: "Prem Kumar",
      targetId: "contractor",
      targetName: "Contractor",
      details: "Created role 'Contractor' with 3 permissions",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: uuidv4(),
      action: "role_assigned",
      actorId: "u2",
      actorName: "Rahul Sharma",
      targetId: "u4",
      targetName: "Amit Verma",
      details: "Assigned role 'Contractor' to Amit Verma",
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
    {
      id: uuidv4(),
      action: "role_updated",
      actorId: "u1",
      actorName: "Prem Kumar",
      targetId: "member",
      targetName: "Member",
      details: "Updated permissions for role 'Member'",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: uuidv4(),
      action: "role_assigned",
      actorId: "u1",
      actorName: "Prem Kumar",
      targetId: "u2",
      targetName: "Rahul Sharma",
      details: "Assigned role 'Admin' to Rahul Sharma",
      timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    },
  ];

  auditLogsStore.push(...entries);
}

// ─── Initialize Store ─────────────────────────────────────────────────────────

let initialized = false;

export function initStore() {
  if (initialized) return;
  seedRoles();
  seedUsers();
  seedAuditLogs();
  initialized = true;
}

// ─── Audit Helper ─────────────────────────────────────────────────────────────

export function addAuditLog(log: Omit<AuditLog, "id" | "timestamp">) {
  auditLogsStore.unshift({
    ...log,
    id: uuidv4(),
    timestamp: new Date().toISOString(),
  });
}
