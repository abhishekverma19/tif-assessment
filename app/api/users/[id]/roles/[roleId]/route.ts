import { NextResponse } from "next/server";
import { initStore, usersStore, rolesStore, addAuditLog } from "@/lib/store";

initStore();

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; roleId: string }> }
) {
  const { id, roleId } = await params;
  const user = usersStore.get(id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (!user.roles.includes(roleId)) {
    return NextResponse.json({ error: "Role not assigned to user" }, { status: 404 });
  }

  if (user.roles.length === 1) {
    return NextResponse.json(
      { error: "Cannot remove the last role from a user" },
      { status: 400 }
    );
  }

  const role = rolesStore.get(roleId);
  const updatedUser = {
    ...user,
    roles: user.roles.filter((r) => r !== roleId),
    updatedAt: new Date().toISOString(),
  };
  usersStore.set(id, updatedUser);

  addAuditLog({
    action: "role_removed",
    actorId: "u1",
    actorName: "Prem Kumar",
    targetId: user.id,
    targetName: user.name,
    details: `Removed role '${role?.name ?? roleId}' from ${user.name}`,
  });

  return NextResponse.json({ data: updatedUser });
}
