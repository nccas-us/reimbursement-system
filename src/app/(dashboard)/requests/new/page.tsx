import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { NewRequestForm } from "./new-request-form";

export default async function NewRequestPage() {
  const session = await getAuth();
  if (!session) redirect("/login");

  // Only employees and super_admin can submit requests
  if (session.user.role !== "employee" && session.user.role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">New Reimbursement Request</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Fill in the details below. You can save as a draft or submit directly.
        </p>
      </div>
      <NewRequestForm />
    </div>
  );
}
