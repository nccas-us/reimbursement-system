import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createRequestSchema } from "@/lib/validations";
import { RequestStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const rawStatus = searchParams.get("status");
  const validStatuses: RequestStatus[] = ["draft", "submitted", "approved", "rejected", "paid"];
  const status: RequestStatus | null = rawStatus && validStatuses.includes(rawStatus as RequestStatus)
    ? (rawStatus as RequestStatus)
    : null;

  const where =
    session.user.role === "employee"
      ? { submittedBy: session.user.id, ...(status ? { status } : {}) }
      : status
      ? { status }
      : {};

  const requests = await db.reimbursementRequest.findMany({
    where,
    include: { submitter: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.user.role !== "employee" && session.user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { amount, dateIncurred, category, description, receiptUrl } = parsed.data;
  const action: "draft" | "submit" = body.action === "submit" ? "submit" : "draft";
  const status: RequestStatus = action === "submit" ? "submitted" : "draft";

  const auditAction = status === "submitted" ? "submitted" : "created";

  // Auto-assign an approver when submitting (round-robin by fewest assigned)
  let assignedTo: string | undefined;
  if (status === "submitted") {
    const approvers = await db.user.findMany({
      where: { role: "approver" },
      select: { id: true, _count: { select: { assignedRequests: true } } },
      orderBy: { assignedRequests: { _count: "asc" } },
      take: 1,
    });
    if (approvers.length > 0) {
      assignedTo = approvers[0].id;
    }
  }

  const [request] = await db.$transaction(async (tx) => {
    const req = await tx.reimbursementRequest.create({
      data: {
        submittedBy: session.user.id,
        amount: parseFloat(amount),
        dateIncurred: new Date(dateIncurred),
        category,
        description,
        receiptUrl,
        status,
        ...(assignedTo ? { assignedTo } : {}),
      },
    });
    await tx.auditLog.create({
      data: { requestId: req.id, actorId: session.user.id, action: auditAction },
    });
    // Notify the assigned approver
    if (assignedTo) {
      await tx.notification.create({
        data: {
          userId: assignedTo,
          message: `New reimbursement request requires your approval ($${parseFloat(amount).toFixed(2)})`,
          link: `/requests/${req.id}`,
        },
      });
    }
    return [req];
  });

  return NextResponse.json({ id: request.id }, { status: 201 });
}
