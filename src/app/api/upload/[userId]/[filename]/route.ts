import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { supabase, STORAGE_BUCKET } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  { params }: { params: { userId: string; filename: string } }
) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Employees can only access their own uploads
  if (session.user.role === "employee" && params.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Sanitize both userId and filename to prevent path traversal
  if (params.userId.includes("..") || params.userId.includes("/") || params.userId.includes("\\")) {
    return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
  }
  if (params.filename.includes("..") || params.filename.includes("/") || params.filename.includes("\\")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const storagePath = `${params.userId}/${params.filename}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(storagePath);

  if (error || !data) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const ext = params.filename.split(".").pop()?.toLowerCase();
  const contentType =
    ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg";

  const buffer = await data.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${params.filename.replace(/["\\]/g, "_")}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
