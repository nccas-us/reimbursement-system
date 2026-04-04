import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Only PDF, PNG, and JPG files are allowed" },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const filename = `${randomUUID()}.${ext}`;

  const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
  const userDir = join(uploadDir, session.user.id);

  await mkdir(userDir, { recursive: true });
  const bytes = await file.arrayBuffer();
  await writeFile(join(userDir, filename), Buffer.from(bytes));

  const url = `/api/upload/${session.user.id}/${filename}`;

  return NextResponse.json({ url }, { status: 201 });
}

export async function GET() {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Serve uploaded files — handled by the [userId]/[filename] dynamic route below.
  // This catch-all is not reachable in practice.
  return NextResponse.json({ error: "Use /api/upload/[userId]/[filename]" }, { status: 400 });
}
