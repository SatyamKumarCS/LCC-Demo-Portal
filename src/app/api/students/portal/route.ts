import { connection } from "next/server";
import { getPortal } from "@/lib/portal-backend";

// The student's profile, milestones, contests and events
export async function GET() {
  await connection();
  const result = await getPortal();
  return Response.json(result, { status: "error" in result ? 503 : 200, headers: { "Cache-Control": "private, no-store" } });
}
