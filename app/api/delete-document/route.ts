import { del } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";

export async function DELETE(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL không hợp lệ." }, { status: 400 });
    }

    if (url.includes("blob.vercel-storage.com")) {
      await del(url);
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] delete-document error:", error);
    // Non-fatal: old file cleanup failing should never block the user's flow.
    return NextResponse.json({ success: false });
  }
}
