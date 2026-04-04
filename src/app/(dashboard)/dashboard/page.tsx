import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { RequestStatus } from "@prisma/client";

const statusConfig: Record<RequestStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
  draft: { label: "Draft", variant: "secondary" },
  submitted: { label: "Submitted", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
  paid: { label: "Paid", variant: "default" },
};

export default async function DashboardPage() {
  const session = await getAuth();
  if (!session) redirect("/login");

  const isEmployee = session.user.role === "employee";

  const requests = await db.reimbursementRequest.findMany({
    where: isEmployee ? { submittedBy: session.user.id } : undefined,
    include: { submitter: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isEmployee ? "My Requests" : "All Requests"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {requests.length} request{requests.length !== 1 ? "s" : ""}
          </p>
        </div>
        {isEmployee && (
          <Button asChild>
            <Link href="/requests/new">
              <PlusCircle className="h-4 w-4 mr-2" />
              New Request
            </Link>
          </Button>
        )}
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No reimbursement requests yet.</p>
            {isEmployee && (
              <Button asChild className="mt-4" variant="outline">
                <Link href="/requests/new">Submit your first request</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Requests</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Description</th>
                    {!isEmployee && (
                      <th className="text-left px-6 py-3 font-medium text-muted-foreground">Submitted By</th>
                    )}
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Category</th>
                    <th className="text-right px-6 py-3 font-medium text-muted-foreground">Amount</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => {
                    const status = statusConfig[req.status];
                    return (
                      <tr key={req.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-medium max-w-xs truncate">{req.description}</td>
                        {!isEmployee && (
                          <td className="px-6 py-4 text-muted-foreground">{req.submitter.name}</td>
                        )}
                        <td className="px-6 py-4 capitalize text-muted-foreground">{req.category}</td>
                        <td className="px-6 py-4 text-right font-mono">
                          {formatCurrency(req.amount.toString(), req.currency)}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{formatDate(req.dateIncurred)}</td>
                        <td className="px-6 py-4">
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/requests/${req.id}`}>View</Link>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
