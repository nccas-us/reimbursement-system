import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Receipt } from "lucide-react";
import { RequestStatus } from "@prisma/client";
import { ApprovalActions } from "./approval-actions";
import { PayAction } from "./pay-action";

const statusConfig: Record<RequestStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
  draft: { label: "Draft", variant: "secondary" },
  submitted: { label: "Submitted", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
  paid: { label: "Paid", variant: "default" },
};

const actionLabels: Record<string, string> = {
  created: "Request created",
  submitted: "Submitted for approval",
  approved: "Approved",
  rejected: "Rejected",
  paid: "Marked as paid",
  edited: "Request edited",
};

export default async function RequestDetailPage({ params }: { params: { id: string } }) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const request = await db.reimbursementRequest.findUnique({
    where: { id: params.id },
    include: {
      submitter: { select: { name: true, email: true } },
      approver: { select: { name: true, email: true } },
      auditLogs: {
        include: { actor: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!request) notFound();

  // Employees can only see their own requests
  if (
    session.user.role === "employee" &&
    request.submittedBy !== session.user.id
  ) {
    redirect("/dashboard");
  }

  const status = statusConfig[request.status];

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Link>
        </Button>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold truncate">{request.description}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Submitted by {request.submitter.name} · {formatDate(request.createdAt)}
          </p>
        </div>
        <Badge variant={status.variant} className="shrink-0 ml-4">
          {status.label}
        </Badge>
      </div>

      {/* Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-semibold text-lg font-mono">
                {formatCurrency(request.amount.toString(), request.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date of Expense</dt>
              <dd className="font-medium">{formatDate(request.dateIncurred)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Category</dt>
              <dd className="capitalize font-medium">{request.category}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Submitted By</dt>
              <dd className="font-medium">{request.submitter.name}</dd>
            </div>
          </dl>

          <div className="text-sm">
            <dt className="text-muted-foreground mb-1">Description</dt>
            <dd className="text-foreground">{request.description}</dd>
          </div>

          {request.receiptUrl && (
            <div className="text-sm">
              <dt className="text-muted-foreground mb-1">Receipt</dt>
              <dd>
                <a
                  href={request.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Receipt className="h-4 w-4" />
                  View receipt
                </a>
              </dd>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval actions — shown to approvers/super_admin when status is submitted */}
      {request.status === "submitted" &&
        (session.user.role === "approver" || session.user.role === "super_admin") &&
        (session.user.role === "super_admin" || request.assignedTo === session.user.id) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Review Decision</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalActions requestId={request.id} />
            </CardContent>
          </Card>
        )}

      {/* Pay action — shown to finance_admin/super_admin when status is approved */}
      {request.status === "approved" &&
        (session.user.role === "finance_admin" || session.user.role === "super_admin") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <PayAction requestId={request.id} />
            </CardContent>
          </Card>
        )}

      {/* Audit trail */}
      {request.auditLogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative border-l border-border ml-3 space-y-4">
              {request.auditLogs.map((log) => (
                <li key={log.id} className="ml-6">
                  <span className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full border bg-background border-border" />
                  <div className="text-sm">
                    <span className="font-medium">{actionLabels[log.action] ?? log.action}</span>
                    <span className="text-muted-foreground"> by {log.actor.name}</span>
                    <span className="text-muted-foreground text-xs ml-2">
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                  {log.comment && (
                    <p className="mt-1 text-sm text-muted-foreground italic">
                      &ldquo;{log.comment}&rdquo;
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
