import { NextResponse } from "next/server";
import { initStore, auditLogsStore } from "@/lib/store";

initStore();

export async function GET() {
  return NextResponse.json({ data: auditLogsStore });
}
