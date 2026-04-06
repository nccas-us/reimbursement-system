import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { randomUUID } from "crypto";
import { supabase, STORAGE_BUCKET } from "@/lib/supabase";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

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

  const ext = MIME_TO_EXT[file.type];
  const filename = `${randomUUID()}.${ext}`;
  const storagePath = `${session.user.id}/${filename}`;

  const bytes = await file.arrayBuffer();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, Buffer.from(bytes), { contentType: file.type });

  if (error) {
    console.error("Supabase upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }

  const url = `/api/upload/${session.user.id}/${filename}`;

  return NextResponse.json({ url }, { status: 201 });
}
