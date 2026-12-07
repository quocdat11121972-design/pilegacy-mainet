// Downscale an uploaded file to a compact JPEG data URL within a byte budget.
export async function fileToDocImage(
  file: File,
  maxDim = 1000,
  budgetBytes = 14000,
): Promise<string | null> {
  try {
    const bitmap = await loadBitmap(file);
    let w = bitmap.width;
    let h = bitmap.height;
    if (w > h && w > maxDim) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else if (h >= w && h > maxDim) {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap as CanvasImageSource, 0, 0, w, h);
    // Keep text legible: prefer high quality and reduce dimensions before quality.
    for (const q of [0.92, 0.86, 0.8, 0.74, 0.68]) {
      const url = canvas.toDataURL("image/jpeg", q);
      if (url.length <= budgetBytes) return url;
    }
    // Last resort: reduce dimensions while retaining readable JPEG quality.
    let current = canvas;
    for (const factor of [0.85, 0.72, 0.6]) {
      const smaller = document.createElement("canvas");
      smaller.width = Math.max(720, Math.round(w * factor));
      smaller.height = Math.max(720, Math.round(h * factor));
      const sctx = smaller.getContext("2d");
      if (!sctx) continue;
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(current, 0, 0, smaller.width, smaller.height);
      current = smaller;
      const url = smaller.toDataURL("image/jpeg", 0.78);
      if (url.length <= budgetBytes) return url;
    }
    return current.toDataURL("image/jpeg", 0.7);
  } catch {
    return null;
  }
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall through */
    }
  }
  return await new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}
