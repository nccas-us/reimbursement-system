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
  if (role !== "approver" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const request = await db.reimbursementRequest.findUnique({
    where: { id: params.id },
  });

  if (!request) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (request.status !== "submitted") {
    return NextResponse.json(
      { error: "Only submitted requests can be approved" },
      { status: 400 }
    );
  }

  // Approvers can only approve requests assigned to them (super_admin can approve any)
  if (role === "approver" && request.assignedTo !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.$transaction(async (tx) => {
    await tx.reimbursementRequest.update({
      where: { id: params.id },
      data: { status: "approved" },
    });
    await tx.auditLog.create({
      data: {
        requestId: params.id,
        actorId: session.user.id,
        action: "approved",
      },
    });
    // Notify the submitter
    await tx.notification.create({
      data: {
        userId: request.submittedBy,
        message: "Your reimbursement request has been approved",
        link: `/requests/${params.id}`,
      },
    });
  });

  return NextResponse.json({ success: true });
}
