import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const rejectSchema = z.object({
  comment: z.string().min(1, "A comment is required when rejecting").max(1000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role;
  if (role !== "approver" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = rejectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "A comment is required when rejecting", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const request = await db.reimbursementRequest.findUnique({
    where: { id: params.id },
  });

  if (!request) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (request.status !== "submitted") {
    return NextResponse.json(
      { error: "Only submitted requests can be rejected" },
      { status: 400 }
    );
  }

  // Approvers can only reject requests assigned to them (super_admin can reject any)
  if (role === "approver" && request.assignedTo !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.$transaction(async (tx) => {
    await tx.reimbursementRequest.update({
      where: { id: params.id },
      data: { status: "rejected" },
    });
    await tx.auditLog.create({
      data: {
        requestId: params.id,
        actorId: session.user.id,
        action: "rejected",
        comment: parsed.data.comment,
      },
    });
    // Notify the submitter
    await tx.notification.create({
      data: {
        userId: request.submittedBy,
        message: "Your reimbursement request has been rejected",
        link: `/requests/${params.id}`,
      },
    });
  });

  return NextResponse.json({ success: true });
}
