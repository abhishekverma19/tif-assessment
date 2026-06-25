import { NextResponse } from "next/server";
import { initStore, usersStore, rolesStore, addAuditLog } from "@/lib/store";
import { z } from "zod";

initStore();

const assignSchema = z.object({ roleId: z.string().min(1) });

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = usersStore.get(id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
  }

  const { roleId } = parsed.data;
  const role = rolesStore.get(roleId);
  if (!role) {
    return NextResponse.json({ error: "Role not found" }, { status: 404 });
  }

  if (user.roles.includes(roleId)) {
    return NextResponse.json({ error: "Role already assigned" }, { status: 409 });
  }

  const updatedUser = {
    ...user,
    roles: [...user.roles, roleId],
    updatedAt: new Date().toISOString(),
  };
  usersStore.set(id, updatedUser);

  addAuditLog({
    action: "role_assigned",
    actorId: "u1",
    actorName: "Prem Kumar",
    targetId: user.id,
    targetName: user.name,
    details: `Assigned role '${role.name}' to ${user.name}`,
  });

  return NextResponse.json({ data: updatedUser }, { status: 200 });
}
