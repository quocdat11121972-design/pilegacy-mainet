import { type NextRequest, NextResponse } from "next/server";
import { uploadToCustomNode } from "@/lib/node-storage";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu tệp ảnh." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ảnh quá lớn (tối đa 25MB)." }, { status: 413 });
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Định dạng ảnh không được hỗ trợ." }, { status: 415 });
    }

    const url = await uploadToCustomNode(file);
    if (!url) {
      return NextResponse.json({ fallbackRequired: true }, { status: 200 });
    }
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[v0] upload-node error:", error);
    return NextResponse.json({ fallbackRequired: true }, { status: 200 });
  }
}
