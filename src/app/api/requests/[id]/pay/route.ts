import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role;
  if (role !== "finance_admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const request = await db.reimbursementRequest.findUnique({
    where: { id: params.id },
  });

  if (!request) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (request.status !== "approved") {
    return NextResponse.json(
      { error: "Only approved requests can be marked as paid" },
      { status: 400 }
    );
  }

  await db.$transaction(async (tx) => {
    await tx.reimbursementRequest.update({
      where: { id: params.id },
      data: { status: "paid" },
    });
    await tx.auditLog.create({
      data: {
        requestId: params.id,
        actorId: session.user.id,
        action: "paid",
      },
    });
    await tx.notification.create({
      data: {
        userId: request.submittedBy,
        message: "Your reimbursement has been paid",
        link: `/requests/${params.id}`,
      },
    });
  });

  return NextResponse.json({ success: true });
}
