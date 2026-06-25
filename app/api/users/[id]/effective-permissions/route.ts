import { NextResponse } from "next/server";
import { initStore, usersStore, rolesStore } from "@/lib/store";
import { resolveEffectivePermissions } from "@/lib/permissions";

initStore();

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = usersStore.get(id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const rolePermissions = user.roles
    .map((roleId) => rolesStore.get(roleId)?.permissions ?? []);

  const effectivePermissions = resolveEffectivePermissions(rolePermissions);

  return NextResponse.json({
    data: {
      userId: user.id,
      roles: user.roles,
      effectivePermissions,
      strategy: "union",
    },
  });
}
