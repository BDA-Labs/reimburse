import { NextResponse } from "next/server";

import { listApprovalQueue } from "@/features/approvals/service";
import { authorizeRequest } from "@/server/session";

/** GET /api/approvals: despesas enviadas esperando revisão (só gestores). */
export async function GET() {
  const auth = await authorizeRequest("MANAGER");
  if (!auth.ok) {
    return auth.response;
  }

  const queue = await listApprovalQueue();
  return NextResponse.json({ data: queue });
}
