import { put } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";
import { isNodeStorageMode, uploadToCustomNode } from "@/lib/node-storage";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const MAX_BYTES = 25 * 1024 * 1024; // 25MB – đủ rộng cho ảnh gốc độ phân giải đầy đủ từ điện thoại hiện đại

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

    // Lưu ảnh gốc độ phân giải đầy đủ vào kho lưu trữ, chỉ đường dẫn công khai được lưu vào hồ sơ người dùng.
    // Nếu kho lưu trữ chuyên dụng (Vercel Blob) chưa được cấu hình hoặc tạm thời lỗi, KHÔNG BAO GIỜ trả lỗi
    // chặn người dùng — báo hiệu "fallbackRequired" để phía trình duyệt tự nén ảnh và lưu trực tiếp dạng
    // Base64 vào hồ sơ (không phụ thuộc kho lưu trữ ngoài), đảm bảo việc tải ảnh luôn thành công.
    const ext = file.name?.includes(".") ? file.name.split(".").pop() : "jpg";
    const pathname = `pilegacy-docs/${crypto.randomUUID()}.${ext || "jpg"}`;

    if (isNodeStorageMode()) {
      const nodeUrl = await uploadToCustomNode(file);
      if (nodeUrl) return NextResponse.json({ url: nodeUrl });
      console.warn("[v0] upload-document: node upload failed, falling back");
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.warn("[v0] upload-document: BLOB_READ_WRITE_TOKEN not set, falling back to inline Base64 storage");
      return NextResponse.json({ fallbackRequired: true }, { status: 200 });
    }

    try {
      const blob = await put(pathname, file, {
        access: "public",
        contentType: file.type || "image/jpeg",
      });
      return NextResponse.json({ url: blob.url });
    } catch (blobError) {
      console.error("[v0] upload-document blob error, falling back to inline Base64 storage:", blobError);
      return NextResponse.json({ fallbackRequired: true }, { status: 200 });
    }
  } catch (error) {
    console.error("[v0] upload-document error:", error);
    return NextResponse.json({ fallbackRequired: true }, { status: 200 });
  }
}
