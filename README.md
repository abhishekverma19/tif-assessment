# Workbench — RBAC Admin Platform

A production-quality SaaS admin platform for role-based access control (RBAC), built as a full-stack prototype with Next.js 15.

## Demo Credentials

```
Email:    admin@workbench.com
Password: Admin@123
```

## Tech Stack

- **Next.js 15** (App Router) — full-stack framework
- **TypeScript** — strict typing everywhere
- **Tailwind CSS v4** — utility-first styling with custom design tokens
- **TanStack Query v5** — server-state management
- **React Hook Form + Zod** — form handling with runtime validation
- **Lucide React** — icon set
- **In-memory data store** — TypeScript Maps, no database required

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open browser
# http://localhost:3000
```

## Features

### Core RBAC Flows
1. **Create / edit roles** — build custom roles by picking permissions from a matrix
2. **Assign / unassign roles** — give users multiple roles via a dialog
3. **View effective permissions** — see what a user can do after all their roles are combined (Union strategy)

### Pages
| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Auth with demo credentials |
| Dashboard | `/dashboard` | Stats, charts, activity timeline |
| Users | `/users` | User table with search & pagination |
| User Detail | `/users/:id` | Profile, roles, effective permissions |
| Roles | `/roles` | Role listing with create/edit/duplicate/delete |
| Create Role | `/roles/new` | Name, description, permission matrix |
| Edit Role | `/roles/:id/edit` | Pre-filled role editor |
| Permissions | `/permissions` | Read-only cross-role permission matrix |
| Settings | `/settings` | General, Team, Permissions, Audit Logs |

### UI Features
- Dark / light mode toggle
- Sidebar navigation
- Breadcrumbs
- Loading skeletons
- Toast notifications
- Confirmation dialogs
- Responsive layout
- Micro-animations

## Sample Data

| User | Role(s) |
|------|---------|
| Prem Kumar | Owner |
| Rahul Sharma | Admin |
| Priya Singh | Member + Viewer |
| Amit Verma | Contractor |

## Permission Resolution

Uses **Union-based RBAC**: if any assigned role grants a permission, the user receives it.

See [Architecture.md](./Architecture.md) for detailed reasoning and alternatives considered.

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/permissions` | Full permission matrix |
| GET | `/api/users` | All users |
| GET | `/api/roles` | All roles |
| POST | `/api/roles` | Create role |
| PUT | `/api/roles/:id` | Update role |
| DELETE | `/api/roles/:id` | Delete role |
| POST | `/api/users/:id/roles` | Assign role |
| DELETE | `/api/users/:id/roles/:roleId` | Remove role |
| GET | `/api/users/:id/effective-permissions` | Effective permissions |
| GET | `/api/audit-logs` | Audit trail |

## Project Structure

```
workbench-rbac/
├── app/                    # Pages & API routes (App Router)
│   ├── api/                # REST API endpoints
│   ├── dashboard/          # Dashboard page
│   ├── login/              # Login page
│   ├── users/              # User management pages
│   ├── roles/              # Role management pages
│   ├── permissions/        # Permission matrix page
│   └── settings/           # Settings page
├── components/             # Reusable UI components
│   ├── layout/             # App shell, sidebar, breadcrumbs
│   ├── roles/              # Permission matrix
│   ├── users/              # User dialogs & drawers
│   └── providers/          # Theme & Query providers
├── hooks/                  # TanStack Query hooks
├── lib/                    # Data store, permissions, utilities
├── types/                  # TypeScript interfaces
├── Architecture.md         # Stack + RBAC strategy docs
└── README.md               # This file
```
