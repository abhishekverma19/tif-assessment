# Architecture — Workbench RBAC

## Stack

| Layer | Technology | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | Unified full-stack solution; API routes and React pages in one project |
| Language | TypeScript (strict) | Type safety across frontend and backend; catches permission key typos at compile time |
| Styling | Tailwind CSS v4 | Utility-first; enables fast, consistent design tokens without a separate CSS bundle |
| UI Components | Shadcn/UI primitives | Accessible, unstyled primitives that integrate with Tailwind and our design system |
| Forms | React Hook Form + Zod | Performant uncontrolled forms with runtime schema validation |
| Server State | TanStack Query v5 | Automatic caching, background refetching, and optimistic updates for API calls |
| Icons | Lucide React | Consistent, tree-shakeable icon set |
| Theme | next-themes | Zero-flicker dark/light mode |
| Data Store | In-memory TypeScript Maps | Zero infrastructure required; seeded data on startup; module-level singleton |
| IDs | uuid v4 | RFC 4122 random IDs for new roles/audit entries |

---

## Permission Resolution Strategy: UNION

When a user has multiple roles, their effective permissions are calculated using the **union** of all permissions across all assigned roles.

### Definition

```
effective_permissions(user) = ⋃ permissions(role) for all role in user.roles
```

### Example

```
User: Priya Singh
Roles: [Member, Viewer]

Member permissions:
  - projects:view, projects:create, projects:edit
  - tasks:view, tasks:create, tasks:edit, tasks:assign
  - members:view
  - settings:view

Viewer permissions:
  - projects:view
  - tasks:view
  - members:view
  - billing:view
  - settings:view

Union result:
  - projects:view ✓ (in both)
  - projects:create ✓ (Member only)
  - projects:edit ✓ (Member only)
  - tasks:view ✓ (both)
  - tasks:create ✓ (Member only)
  - tasks:edit ✓ (Member only)
  - tasks:assign ✓ (Member only)
  - members:view ✓ (both)
  - billing:view ✓ (Viewer only)
  - settings:view ✓ (both)
```

### Why Union?

1. **Simplicity** — No priority rules, no conflict resolution needed
2. **Predictability** — Admins can reason about combined permissions without mental overhead
3. **Industry Standard** — Used by GitHub Teams, AWS IAM (allow-based), GCP IAM
4. **No Deny Rules** — Our use case has no need for explicit denials; roles only grant access
5. **Additive Security Model** — Adding a role can only expand, never accidentally restrict, a user's access

### Alternative Considered: Intersection

We briefly considered **intersection** (user gets only permissions shared by ALL roles) but rejected it because:
- It makes role stacking counterproductive
- Assigning more roles would reduce access, which is confusing
- It doesn't match common team mental models

---

## Data Store

The app uses module-level TypeScript `Map<string, T>` objects as an in-memory database:

```typescript
export const rolesStore = new Map<string, Role>();
export const usersStore = new Map<string, User>();
export const auditLogsStore: AuditLog[] = [];
```

These are initialized once via `initStore()` which seeds default roles, users, and audit entries.

**Trade-off:** Data resets on server restart. For production, replace with PostgreSQL + Prisma.

---

## API Design

All routes follow REST conventions and return `{ data: T }` or `{ error: string }`.

| Method | Route | Description |
|---|---|---|
| GET | `/api/permissions` | Full permission matrix grouped by resource |
| GET | `/api/users` | List all users |
| GET | `/api/roles` | List all roles |
| POST | `/api/roles` | Create a new role |
| PUT | `/api/roles/:id` | Update a role |
| DELETE | `/api/roles/:id` | Delete a non-system role |
| POST | `/api/users/:id/roles` | Assign a role to a user |
| DELETE | `/api/users/:id/roles/:roleId` | Remove a role from a user |
| GET | `/api/users/:id/effective-permissions` | Compute union permissions |
| GET | `/api/audit-logs` | Retrieve audit log entries |

---

## Component Architecture

```
AppShell
  ├── Sidebar (navigation, user profile, theme toggle)
  ├── Header (breadcrumbs, page actions)
  └── Main (page content)
      ├── Dashboard (stats, charts, timeline)
      ├── UsersPage → UserRow → AssignRoleDialog, PermissionPreviewDrawer
      ├── UserDetailPage (profile, roles, effective permissions)
      ├── RolesPage → RoleCard
      ├── CreateRolePage → PermissionMatrix
      ├── EditRolePage → PermissionMatrix (pre-filled)
      ├── PermissionsPage (read-only cross-role matrix)
      └── SettingsPage (General, Team, Permissions, Audit Logs tabs)
```

---

## Key Design Decisions

- **System roles** (Owner, Admin, Member, Viewer) cannot be deleted — enforced at the API level
- **Last role protection** — removing the last role from a user is blocked at the API level  
- **Audit trail** — every role assign/remove/create/update/delete writes to `auditLogsStore`
- **Type safety** — `PermissionKey` is a template literal type (`${Resource}:${string}`) catching typos at compile time
