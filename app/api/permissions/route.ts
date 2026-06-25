import { NextResponse } from "next/server";
import { initStore, rolesStore } from "@/lib/store";
import { PERMISSION_MATRIX, ALL_PERMISSIONS } from "@/lib/permissions";

initStore();

export async function GET() {
  return NextResponse.json({
    data: PERMISSION_MATRIX,
    total: ALL_PERMISSIONS.length,
  });
}
