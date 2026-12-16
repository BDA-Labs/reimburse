import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import {
  ApprovalTable,
  ApprovalTableSkeleton,
} from "@/features/approvals/components/approval-table";
import { listApprovalQueue } from "@/features/approvals/service";
import { requireRole } from "@/server/session";

export const metadata: Metadata = { title: "Aprovações · Reimburse" };

export default function ApprovalsPage() {
  return (
    <>
      <PageHeader
        title="Aprovações"
        description="Despesas enviadas pelos colaboradores, das mais antigas para as mais novas."
      />
      <Suspense fallback={<ApprovalTableSkeleton />}>
        <ApprovalQueue />
      </Suspense>
    </>
  );
}

async function ApprovalQueue() {
  // Checa o papel antes de tocar no banco.
  await requireRole("MANAGER");
  const queue = await listApprovalQueue();
  return <ApprovalTable queue={queue} />;
}
