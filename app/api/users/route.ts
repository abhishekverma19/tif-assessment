import { NextResponse } from "next/server";
import { initStore, usersStore } from "@/lib/store";

initStore();

export async function GET() {
  const users = Array.from(usersStore.values());
  return NextResponse.json({ data: users, total: users.length });
}
