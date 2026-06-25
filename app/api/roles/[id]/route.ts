import { NextResponse } from "next/server";
import { z } from "zod";
import { initStore, rolesStore, usersStore, addAuditLog } from "@/lib/store";
import { PermissionKey } from "@/lib/permissions";

initStore();

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const role = rolesStore.get(id);
  if (!role) {
    return NextResponse.json({ error: "Role not found" }, { status: 404 });
  }
  return NextResponse.json({ data: role });
}

const updateRoleSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().max(200).optional(),
  permissions: z.array(z.string()).min(1).optional(),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const role = rolesStore.get(id);
  if (!role) {
    return NextResponse.json({ error: "Role not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, description, permissions } = parsed.data;

  // Check name uniqueness if changing
  if (name && name.toLowerCase() !== role.name.toLowerCase()) {
    const conflict = Array.from(rolesStore.values()).find(
      (r) => r.id !== id && r.name.toLowerCase() === name.toLowerCase()
    );
    if (conflict) {
      return NextResponse.json(
        { error: `A role named '${name}' already exists` },
        { status: 409 }
      );
    }
  }

  const updatedRole = {
    ...role,
    ...(name && { name }),
    ...(description !== undefined && { description }),
    ...(permissions && { permissions: permissions as PermissionKey[] }),
    updatedAt: new Date().toISOString(),
  };

  rolesStore.set(id, updatedRole);

  addAuditLog({
    action: "role_updated",
    actorId: "u1",
    actorName: "Prem Kumar",
    targetId: updatedRole.id,
    targetName: updatedRole.name,
    details: `Updated role '${updatedRole.name}'`,
  });

  return NextResponse.json({ data: updatedRole });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const role = rolesStore.get(id);
  if (!role) {
    return NextResponse.json({ error: "Role not found" }, { status: 404 });
  }

  if (role.isSystem) {
    return NextResponse.json(
      { error: "System roles cannot be deleted" },
      { status: 403 }
    );
  }

  // Remove role from any users who have it
  for (const [uid, user] of usersStore.entries()) {
    if (user.roles.includes(id)) {
      usersStore.set(uid, {
        ...user,
        roles: user.roles.filter((r) => r !== id),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  rolesStore.delete(id);

  addAuditLog({
    action: "role_deleted",
    actorId: "u1",
    actorName: "Prem Kumar",
    targetId: id,
    targetName: role.name,
    details: `Deleted role '${role.name}'`,
  });

  return NextResponse.json({ message: "Role deleted successfully" });
}
