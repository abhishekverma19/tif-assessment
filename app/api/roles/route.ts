import { NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { initStore, rolesStore, addAuditLog } from "@/lib/store";
import { ALL_PERMISSION_KEYS, PermissionKey } from "@/lib/permissions";
import { Role } from "@/types";

initStore();

export async function GET() {
  const roles = Array.from(rolesStore.values());
  return NextResponse.json({ data: roles, total: roles.length });
}

const createRoleSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().max(200).optional().default(""),
  permissions: z.array(z.string()).min(1),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, description, permissions } = parsed.data;

  // Check for duplicate name
  const existing = Array.from(rolesStore.values()).find(
    (r) => r.name.toLowerCase() === name.toLowerCase()
  );
  if (existing) {
    return NextResponse.json(
      { error: `A role named '${name}' already exists` },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const newRole: Role = {
    id: uuidv4(),
    name,
    description: description ?? "",
    permissions: permissions as PermissionKey[],
    isSystem: false,
    createdAt: now,
    updatedAt: now,
  };

  rolesStore.set(newRole.id, newRole);

  addAuditLog({
    action: "role_created",
    actorId: "u1",
    actorName: "Prem Kumar",
    targetId: newRole.id,
    targetName: newRole.name,
    details: `Created role '${newRole.name}' with ${permissions.length} permissions`,
  });

  return NextResponse.json({ data: newRole }, { status: 201 });
}
