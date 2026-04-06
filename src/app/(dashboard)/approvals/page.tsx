import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ApprovalsPage() {
  const session = await getAuth();
  if (!session) redirect("/login");

  const role = session.user.role;
  if (role !== "approver" && role !== "super_admin") {
    redirect("/dashboard");
  }

  const requests = await db.reimbursementRequest.findMany({
    where: {
      status: "submitted",
      // Approvers see only their assigned requests; super_admin sees all
      ...(role === "approver" ? { assignedTo: session.user.id } : {}),
    },
    include: { submitter: { select: { name: true, email: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Approval Queue</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {requests.length} request{requests.length !== 1 ? "s" : ""} pending review
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No requests pending approval.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Pending Requests</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Description</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Submitted By</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Category</th>
                    <th className="text-right px-6 py-3 font-medium text-muted-foreground">Amount</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium max-w-xs truncate">{req.description}</td>
                      <td className="px-6 py-4 text-muted-foreground">{req.submitter.name}</td>
                      <td className="px-6 py-4 capitalize text-muted-foreground">{req.category}</td>
                      <td className="px-6 py-4 text-right font-mono">
                        {formatCurrency(req.amount.toString(), req.currency)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{formatDate(req.dateIncurred)}</td>
                      <td className="px-6 py-4">
                        <Badge variant="warning">Submitted</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/requests/${req.id}`}>Review</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
