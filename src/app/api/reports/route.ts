import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { RequestStatus, Category } from "@prisma/client";
import { Prisma } from "@prisma/client";

const validStatuses: RequestStatus[] = ["draft", "submitted", "approved", "rejected", "paid"];
const validCategories: Category[] = ["travel", "meals", "supplies", "software", "other"];

export async function GET(req: NextRequest) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role;
  if (role !== "finance_admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const format = searchParams.get("format"); // "csv" for export

  const where: Prisma.ReimbursementRequestWhereInput = {};

  if (from || to) {
    where.dateIncurred = {};
    if (from) where.dateIncurred.gte = new Date(from);
    if (to) where.dateIncurred.lte = new Date(to);
  }

  if (category && validCategories.includes(category as Category)) {
    where.category = category as Category;
  }

  if (status && validStatuses.includes(status as RequestStatus)) {
    where.status = status as RequestStatus;
  }

  const requests = await db.reimbursementRequest.findMany({
    where,
    include: {
      submitter: { select: { name: true, department: true } },
    },
    orderBy: { dateIncurred: "desc" },
  });

  // Summary stats
  const totalAmount = requests.reduce((sum, r) => sum + Number(r.amount), 0);
  const byCategory = requests.reduce<Record<string, number>>((acc, r) => {
    acc[r.category] = (acc[r.category] ?? 0) + Number(r.amount);
    return acc;
  }, {});
  const byStatus = requests.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});

  if (format === "csv") {
    const header = "ID,Submitted By,Department,Category,Amount,Currency,Date Incurred,Status,Description";
    const rows = requests.map((r) =>
      [
        r.id,
        `"${r.submitter.name}"`,
        `"${r.submitter.department ?? ""}"`,
        r.category,
        Number(r.amount).toFixed(2),
        r.currency,
        r.dateIncurred.toISOString().split("T")[0],
        r.status,
        `"${r.description.replace(/"/g, '""')}"`,
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="reimbursement-report.csv"`,
      },
    });
  }

  return NextResponse.json({
    summary: {
      totalCount: requests.length,
      totalAmount,
      byCategory,
      byStatus,
    },
    requests: requests.map((r) => ({
      id: r.id,
      submitterName: r.submitter.name,
      department: r.submitter.department,
      category: r.category,
      amount: Number(r.amount),
      currency: r.currency,
      dateIncurred: r.dateIncurred,
      status: r.status,
      description: r.description,
    })),
  });
}
