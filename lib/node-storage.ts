export const isNodeStorageMode = () => process.env.STORAGE_MODE === "node";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};
const TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

function resolveImageType(file: File): string {
  if (file.type && EXT_BY_TYPE[file.type]) return file.type;
  const ext = file.name?.split(".").pop()?.toLowerCase() ?? "";
  return TYPE_BY_EXT[ext] ?? "image/jpeg";
}

function withExtension(name: string | undefined, contentType: string): string {
  const ext = EXT_BY_TYPE[contentType] ?? "jpg";
  const base = (name || "document").replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "_") || "document";
  return `${base}.${ext}`;
}

// Gửi ảnh tới Custom Storage Node qua HTTPS. Trả về URL HTTPS công khai của ảnh, hoặc null nếu node chưa cấu hình/lỗi.
export async function uploadToCustomNode(file: File): Promise<string | null> {
  const endpoint = process.env.CUSTOM_NODE_ENDPOINT;
  const secret = process.env.CUSTOM_NODE_SECRET_KEY;

  if (!endpoint || !secret) {
    console.warn("[v0] node-storage: CUSTOM_NODE_ENDPOINT or CUSTOM_NODE_SECRET_KEY not set");
    return null;
  }
  if (!endpoint.startsWith("https://")) {
    console.warn("[v0] node-storage: CUSTOM_NODE_ENDPOINT must use HTTPS");
    return null;
  }

  try {
    const contentType = resolveImageType(file);
    const body = new FormData();
    // Gửi nguyên byte gốc (không qua canvas/nén), kèm Content-Type và đuôi tệp khớp với loại ảnh.
    body.append(
      "file",
      new Blob([await file.arrayBuffer()], { type: contentType }),
      withExtension(file.name, contentType),
    );

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      body,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      console.error("[v0] node-storage: node responded", response.status);
      return null;
    }

    const data = (await response.json().catch(() => null)) as { url?: unknown } | null;
    const url = typeof data?.url === "string" ? data.url : null;
    if (!url || !url.startsWith("https://")) {
      console.error("[v0] node-storage: node did not return an https url");
      return null;
    }
    return url;
  } catch (error) {
    console.error("[v0] node-storage: upload failed", error);
    return null;
  }
}
