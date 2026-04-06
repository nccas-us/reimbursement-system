import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { ReportsView } from "./reports-view";

export default async function ReportsPage() {
  const session = await getAuth();
  if (!session) redirect("/login");

  const role = session.user.role;
  if (role !== "finance_admin" && role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Filter and export reimbursement data
        </p>
      </div>
      <ReportsView />
    </div>
  );
}
