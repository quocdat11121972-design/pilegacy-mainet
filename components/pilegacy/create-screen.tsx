"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Button, Card, Field, TextArea, TextInput } from "./ui";
import type { Beneficiary, DocSlot, DocsBlob, WillForm, WillType } from "@/lib/pilegacy/data";
import { DOC_IMG_CAP, CONTRACT_IMG_CAP, requiredDocsFor } from "@/lib/pilegacy/data";
import { FaceVerification } from "./face-verification";
import { PaySubmitButton } from "./pay-submit-button";
import { useAdGate } from "./ad-gate";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { translations, type Language } from "@/lib/pilegacy/i18n";

type Step = "start" | "heir" | "beneficiary" | "face-verification" | "signatures";
type ProfileType = "inheritance_contract" | "inheritance_no_contract" | "gift_contract" | "gift_no_contract";
type Person = { name: string; phone: string; email: string; address: string; piAccount: string; wallet: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

// Nén ảnh chữ ký (canvas độ phân giải cao) về kích thước nhỏ trước khi lưu vào hồ sơ
function compressSignature(src: string): Promise<string> {
  return new Promise((resolve) => {
    if (!src) {
      resolve("");
      return;
    }
    const width = 320;
    const height = 110;
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        resolve("");
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => resolve("");
    image.src = src;
  });
}
function optionsFor(language: Language): Array<{ id: ProfileType; label: string; description: string }> {
  const t = translations[language];
  return [
    { id: "inheritance_contract", label: t.createOptInheritanceContractLabel, description: t.createOptInheritanceContractDesc },
    { id: "inheritance_no_contract", label: t.createOptInheritanceNoContractLabel, description: t.createOptInheritanceNoContractDesc },
    { id: "gift_contract", label: t.createOptGiftContractLabel, description: t.createOptGiftContractDesc },
    { id: "gift_no_contract", label: t.createOptGiftNoContractLabel, description: t.createOptGiftNoContractDesc },
  ];
}

const emptyPerson = (): Person => ({ name: "", phone: "", email: "", address: "", piAccount: "", wallet: "" });

function PersonFields({ value, onChange, language }: { value: Person; onChange: (value: Person) => void; language: Language }) {
  const t = translations[language];
  // Bản lưu cũ/hỏng có thể thiếu một vài khóa — luôn quy về chuỗi rỗng mặc định thay vì
  // để undefined.trim() làm vỡ toàn bộ bước Nhập hồ sơ.
  const safe: Person = {
    name: value?.name ?? "",
    phone: value?.phone ?? "",
    email: value?.email ?? "",
    address: value?.address ?? "",
    piAccount: value?.piAccount ?? "",
    wallet: value?.wallet ?? "",
  };
  const set = (key: keyof Person, next: string) => onChange({ ...safe, [key]: next });
  const emailInvalid = safe.email.trim().length > 0 && !EMAIL_PATTERN.test(safe.email.trim());
  return <div className="space-y-3">
    <Field label={t.fieldFullName} required><TextInput value={safe.name} onChange={(event) => set("name", event.target.value)} /></Field>
    <Field label={t.fieldPhone} required><TextInput inputMode="tel" value={safe.phone} onChange={(event) => set("phone", event.target.value)} /></Field>
    <Field label={t.fieldEmail} required>
      <TextInput
        type="email"
        name="user_email"
        placeholder={t.fieldEmailPlaceholder}
        required
        value={safe.email}
        onChange={(event) => set("email", event.target.value)}
      />
      {emailInvalid && <p className="mt-1 text-xs text-destructive">{t.fieldEmailInvalid}</p>}
    </Field>
    <Field label={t.fieldAddress} required><TextArea value={safe.address} onChange={(event) => set("address", event.target.value)} /></Field>
    <Field label={t.fieldPiAccount} required><TextInput value={safe.piAccount} onChange={(event) => set("piAccount", event.target.value)} /></Field>
    <Field label={t.fieldPiWallet} required><TextInput value={safe.wallet} onChange={(event) => set("wallet", event.target.value)} /></Field>
  </div>;
}

const PROCESSING_FEE_PI = 1;
const MAINTENANCE_FEE_RATE = 0.2;
const TRANSFER_FEE_RATE = 0.02;

function formatPi(value: number): string {
  return value.toLocaleString("vi-VN", { minimumFractionDigits: 0, maximumFractionDigits: 6 });
}

// Hiển thị bảng tính phí dựa trên số lượng Pi người dùng nhập; báo rõ "không hợp lệ" khi
// giá trị không phải số dương hợp lệ, thay vì âm thầm bỏ qua hoặc tính sai.
function FeeBreakdown({ amount, language }: { amount: string; language: Language }) {
  const t = translations[language];
  const trimmed = amount.trim();
  if (!trimmed) return null;

  // Người dùng Việt thường gõ số thập phân bằng dấu phẩy (vd "1,5") thay vì dấu chấm.
  // Chuẩn hóa: nếu có cả hai dấu, dấu xuất hiện SAU CÙNG là dấu thập phân thật, các dấu
  // còn lại là dấu phân tách hàng nghìn và bị loại bỏ. Nếu chỉ có một loại dấu xuất hiện
  // một lần ở gần cuối chuỗi, cũng coi là dấu thập phân thay vì phân tách hàng nghìn.
  const lastComma = trimmed.lastIndexOf(",");
  const lastDot = trimmed.lastIndexOf(".");
  let normalized = trimmed;
  if (lastComma !== -1 && lastDot !== -1) {
    const decimalIndex = Math.max(lastComma, lastDot);
    normalized =
      trimmed.slice(0, decimalIndex).replace(/[.,]/g, "") + "." + trimmed.slice(decimalIndex + 1);
  } else if (lastComma !== -1) {
    normalized = trimmed.replace(/,/g, (match, offset) => (offset === lastComma ? "." : ""));
  } else if (lastDot !== -1 && trimmed.indexOf(".") !== lastDot) {
    // Nhiều dấu chấm và không có dấu phẩy (vd "1.000.000" hoặc "100.000.000"): theo quy ước
    // Việt Nam, TẤT CẢ dấu chấm đều là phân tách hàng nghìn (không có dấu chấm nào là thập
    // phân, vì thập phân dùng dấu phẩy). Loại bỏ toàn bộ dấu chấm thay vì coi dấu cuối là
    // thập phân, để tránh cắt mất một nhóm số (vd "100.000.000" bị hiểu nhầm thành 100.000).
    normalized = trimmed.replace(/\./g, "");
  }
  const numeric = Number(normalized);
  const isInvalid = !Number.isFinite(numeric) || numeric <= 0;

  if (isInvalid) {
    return (
      <p className="-mt-1 text-xs font-medium text-destructive">
            {t.feeInvalidAmount}
      </p>
    );
  }

  const maintenanceFee = numeric * MAINTENANCE_FEE_RATE;
  const transferFee = numeric * TRANSFER_FEE_RATE;
  const totalFee = PROCESSING_FEE_PI + maintenanceFee + transferFee;
  const netAmount = numeric - maintenanceFee - transferFee;

  return (
    <div className="-mt-1 space-y-1.5 rounded-lg border border-border bg-muted/30 p-3 text-xs leading-5">
      <p className="font-semibold text-foreground">{t.feeEstimateTitle}</p>
      <div className="flex items-center justify-between text-muted-foreground">
        <span>{t.feeProcessing}</span><span>{formatPi(PROCESSING_FEE_PI)} π</span>
      </div>
      <div className="flex items-center justify-between text-muted-foreground">
        <span>{t.feeMaintenance}</span><span>{formatPi(maintenanceFee)} π</span>
      </div>
      <div className="flex items-center justify-between text-muted-foreground">
        <span>{t.feeTransfer}</span><span>{formatPi(transferFee)} π</span>
      </div>
      <div className="flex items-center justify-between border-t border-border pt-1.5 font-semibold text-foreground">
        <span>{t.feeTotalEstimate}</span><span>{formatPi(totalFee)} π</span>
      </div>
      <div className="flex items-center justify-between font-semibold text-primary">
        <span>{t.feeNetAmount}</span><span>{formatPi(netAmount)} π</span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {t.feeDisclaimer}
      </p>
    </div>
  );
}

function valid(person: Person) {
  return (
    person.name.trim().length > 1 &&
    person.phone.replace(/\D/g, "").length >= 8 &&
    EMAIL_PATTERN.test(person.email.trim()) &&
    person.address.trim().length > 2 &&
    person.piAccount.trim().length > 1 &&
    person.wallet.trim().length > 7
  );
}

type SignaturePadProps = {
  label: string;
  nameLabel: string;
  name: string;
  signature: string;
  onNameChange: (name: string) => void;
  onSignatureChange: (signature: string) => void;
  isRelativeField?: boolean;
  language: Language;
};

function SignaturePad({ label, nameLabel, name, signature, onNameChange, onSignatureChange, isRelativeField, language }: SignaturePadProps) {
  const t = translations[language];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.max(1, window.devicePixelRatio || 1);
    const logicalWidth = 640;
    const logicalHeight = 220;
    canvas.width = logicalWidth * ratio;
    canvas.height = logicalHeight * ratio;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.imageSmoothingEnabled = true;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, logicalWidth, logicalHeight);
    context.strokeStyle = "#101828";
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    if (signature) {
      const image = new Image();
      image.onload = () => context.drawImage(image, 0, 0, logicalWidth, logicalHeight);
      image.src = signature;
    }
  }, []);

  const pointFromEvent = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * 640, y: ((event.clientY - rect.top) / rect.height) * 220 };
  };

  const start = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = pointFromEvent(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    lastPointRef.current = point;
  };

  const draw = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const point = pointFromEvent(event);
    const last = lastPointRef.current;
    const context = canvasRef.current?.getContext("2d");
    if (!point || !last || !context) return;
    context.strokeStyle = "#101828";
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    const distance = Math.hypot(point.x - last.x, point.y - last.y);
    const steps = Math.max(1, Math.ceil(distance / 3));
    context.beginPath();
    context.moveTo(last.x, last.y);
    for (let index = 1; index <= steps; index += 1) {
      const progress = index / steps;
      context.lineTo(last.x + (point.x - last.x) * progress, last.y + (point.y - last.y) * progress);
    }
    context.stroke();
    lastPointRef.current = point;
    onSignatureChange(canvasRef.current!.toDataURL("image/png"));
  };

  const stop = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    lastPointRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, 640, 220);
    onSignatureChange("");
  };

  return <section className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
    <div><h3 className="pl-title-purple font-bold">{label}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{t.sigDrawInstructions}</p></div>
    <canvas ref={canvasRef} aria-label={fillTemplate(t.sigCanvasAriaLabel, { label })} className="block h-44 w-full touch-none rounded-xl border-2 border-dashed border-primary/40 bg-white" onPointerDown={start} onPointerMove={draw} onPointerUp={stop} onPointerCancel={stop} />
    <Button full variant="outline" type="button" onClick={clear}>{t.sigClearButton}</Button>
    <Field label={nameLabel} required>
      {isRelativeField ? (
        <div className="space-y-2">
          <TextArea
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            rows={10}
            placeholder={t.sigRelativeNamesPlaceholder}
            aria-label={t.sigRelativeNamesAriaLabel}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.stopPropagation();
              }
            }}
          />
          <Button
            full
            variant="outline"
            type="button"
            onClick={() => {
              const next = name ? `${name.replace(/\s+$/, "")}\n` : "\n";
              onNameChange(next);
            }}
          >
            {t.sigAddPersonButton}
          </Button>
        </div>
      ) : (
        <TextInput value={name} onChange={(event) => onNameChange(event.target.value)} placeholder={t.sigBeneficiaryNamePlaceholder} />
      )}
    </Field>
  </section>;
}

class DocImageProcessError extends Error {}

const DOC_UPLOAD_ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const DOC_UPLOAD_MAX_BYTES = 25 * 1024 * 1024; // 25MB — khớp với giới hạn phía server (/api/upload-document)
const DOC_FALLBACK_TARGET_BYTES = 45000; // mục tiêu Base64 nội tuyến khi chưa có kho lưu trữ chuyên dụng

// Nén ảnh ngay trên trình duyệt (tối đa cạnh dài 2560px, giảm dần chất lượng JPEG) để vừa ngân sách
// lưu trữ trong hồ sơ — dùng khi kho lưu trữ chuyên dụng chưa sẵn sàng, luôn giữ độ nét cao nhất có
// thể trong giới hạn dung lượng cho phép thay vì nén cứng xuống một mức cố định.
function compressDocImageToDataUrl(file: File, targetBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-fail"));
    reader.onload = () => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onerror = () => reject(new Error("decode-fail"));
      img.onload = () => {
        // WebP giữ chữ nhỏ rõ hơn JPEG ở cùng dung lượng; chỉ dùng nếu trình duyệt hỗ trợ xuất WebP.
        const probe = document.createElement("canvas");
        probe.width = probe.height = 1;
        const mime = probe.toDataURL("image/webp").startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
        // Bắt đầu từ Full HD (1920px) và giữ độ phân giải cao nhất có thể: với mỗi kích thước, thử
        // giảm dần chất lượng trước khi hạ kích thước, để chữ nhỏ trên giấy tờ vẫn rõ.
        const dims = [1920, 1700, 1500, 1320, 1160, 1020, 900, 780, 660, 540, 420, 320];
        const qualities = [0.8, 0.68, 0.58, 0.48, 0.4, 0.32];
        let out = "";
        for (const dim of dims) {
          const scale = Math.min(1, dim / Math.max(img.naturalWidth, img.naturalHeight, 1));
          const width = Math.max(1, Math.round(img.naturalWidth * scale));
          const height = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) break;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, width, height);
          for (const quality of qualities) {
            out = canvas.toDataURL(mime, quality);
            if (out.length <= targetBytes) return resolve(out);
          }
        }
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// Tải thẳng tệp ảnh GỐC (không qua canvas, không nén) lên Vercel Blob — lưu trữ tệp chuyên dụng,
// không bị giới hạn ~64KB/giá trị như hồ sơ Pi. Hồ sơ chỉ lưu LẠI ĐƯỜNG DẪN (URL) của ảnh, nên luôn
// nhẹ và nằm trong giới hạn lưu trữ dù ảnh gốc nặng hàng MB. Nhờ vậy ảnh hiển thị cho Admin đối soát
// giữ nguyên 100% độ phân giải/chi tiết như ảnh chụp từ điện thoại — không còn phải đánh đổi giữa
// "đủ chỗ lưu" và "đủ nét để đọc chữ nhỏ/con dấu" như khi lưu base64 trực tiếp vào hồ sơ.
// Nếu kho lưu trữ chuyên dụng chưa sẵn sàng (hoặc gặp lỗi tạm thời), TỰ ĐỘNG chuyển sang nén ảnh
// ngay trên trình duyệt rồi lưu Base64 trực tiếp vào hồ sơ — việc tải ảnh KHÔNG BAO GIỜ thất bại
// chỉ vì thiếu kết nối kho lưu trữ ngoài.
async function uploadDocumentImage(file: File, language: Language): Promise<string> {
  const t = translations[language];
  if (file.type && !DOC_UPLOAD_ALLOWED_TYPES.has(file.type)) {
    throw new DocImageProcessError(t.docErrUnsupportedFormat);
  }
  if (file.size > DOC_UPLOAD_MAX_BYTES) {
    throw new DocImageProcessError(t.docErrTooLarge);
  }

  let needsFallback = false;
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/upload-document", { method: "POST", body: formData });
    if (response.ok) {
      const data = await response.json().catch(() => null);
      if (data?.url) return data.url as string;
      if (data?.fallbackRequired) needsFallback = true;
    } else {
      needsFallback = true;
    }
  } catch {
    needsFallback = true;
  }

  if (!needsFallback) throw new DocImageProcessError(t.docErrUploadFailedGeneric);

  try {
    return await compressDocImageToDataUrl(file, DOC_FALLBACK_TARGET_BYTES);
  } catch {
    throw new DocImageProcessError(t.docErrUploadFailedGeneric);
  }
}

// Xóa ảnh cũ khỏi Vercel Blob khi người dùng thay/xóa ảnh — dọn dẹp ngầm, không chặn/báo lỗi cho
// người dùng nếu việc dọn dẹp thất bại (ảnh đã bị gỡ khỏi hồ sơ là điều quan trọng nhất).
function deleteDocumentImage(url: string) {
  if (!url || !url.startsWith("https://")) return;
  fetch("/api/delete-document", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => {});
}

const DOCUMENT_SLOTS: DocSlot[] = ["cccd", "birthCert", "deathCert", "redContract", "personalCert"];

function emptyDocuments(): DocsBlob {
  return { cccd: [], birthCert: [], deathCert: [], redContract: [], personalCert: [] };
}

// Dữ liệu hồ sơ tài liệu có thể đến từ một bản lưu cũ/không đầy đủ (thiếu khóa, giá trị null...).
// Luôn chuẩn hóa về đủ 5 khóa với mảng rỗng mặc định trước khi dùng, để không bao giờ gọi
// .length/.map/.filter trên undefined và làm vỡ màn hình.
function normalizeDocs(value: DocsBlob | null | undefined): DocsBlob {
  const empty = emptyDocuments();
  if (!value) return empty;
  return {
    cccd: Array.isArray(value.cccd) ? value.cccd : empty.cccd,
    birthCert: Array.isArray(value.birthCert) ? value.birthCert : empty.birthCert,
    deathCert: Array.isArray(value.deathCert) ? value.deathCert : empty.deathCert,
    redContract: Array.isArray(value.redContract) ? value.redContract : empty.redContract,
    personalCert: Array.isArray(value.personalCert) ? value.personalCert : empty.personalCert,
  };
}

  function Attachments({ value, onChange, form, type, language }: { value: DocsBlob; onChange: (next: DocsBlob) => void; form: WillForm; type: WillType; language: Language }) {
  // Cô lập theo đúng loại hồ sơ đã chọn: chỉ hiển thị các mục tài liệu thuộc về loại đó,
  // ẩn hoàn toàn các mục không liên quan (ví dụ chọn "Có hợp đồng" thì không hiện Giấy khai
  // sinh/Giấy chứng tử của "Không hợp đồng", và ngược lại). Tặng cho không hợp đồng dùng
  // Giấy tờ thân nhân (nhiều ảnh) thay cho Giấy chứng tử (chỉ áp dụng cho thừa kế).
  const requiredSlots = requiredDocsFor(form, type) ?? [];
  const { pushToast } = usePilegacy();
  const t = translations[language];
  const [active, setActive] = useState<{ src: string; label: string } | null>(null);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Chuẩn hóa dữ liệu đầu vào: nếu thiếu khóa hoặc giá trị không phải mảng (bản lưu cũ/hỏng),
  // luôn quy về mảng rỗng thay vì để undefined làm vỡ .length/.map/.filter bên dưới.
  const safeValue = normalizeDocs(value);

  // Luôn giữ tham chiếu tới dữ liệu MỚI NHẤT. Việc nén ảnh diễn ra không đồng bộ (mất vài trăm ms);
  // nếu người dùng chọn ảnh cho nhiều ô gần nhau, ô xử lý xong sau sẽ vô tình ghi đè và XÓA MẤT ảnh
  // mà ô xử lý xong trước đó vừa lưu, do cả hai đều dựa trên bản dữ liệu "value" cũ chụp lại lúc bắt
  // đầu chọn ảnh. Dùng ref để mỗi lượt lưu luôn cộng dồn trên dữ liệu mới nhất, tránh mất ảnh khi tải
  // nhiều ảnh liên tiếp (ví dụ: chọn Mặt trước rồi Mặt sau CCCD, hoặc CCCD rồi Hợp đồng, trong vài giây).
  const valueRef = useRef(safeValue);
  useEffect(() => {
    valueRef.current = safeValue;
  }, [safeValue]);

  useEffect(() => () => {
    Object.values(safeValue).flat().forEach((src) => { if (src?.startsWith?.("blob:")) URL.revokeObjectURL(src); });
  }, [safeValue]);

  const [uploading, setUploading] = useState(false);

  // Theo dõi ảnh nào bị lỗi thật sự khi trình duyệt KHÔNG decode được (tệp hỏng/dữ liệu đứt giữa
  // đường) — để hiển thị rõ "Ảnh lỗi, vui lòng tải lại" NGAY TẠI Ô đó thay vì để icon ảnh vỡ mặc định
  // của trình duyệt (khó nhận biết, trông như "xem không được" mà không rõ vì sao) hoặc im lặng không
  // hiển thị gì. Người dùng xóa ảnh lỗi rồi tải lại ảnh khác ngay tại đúng ô đó.
  const [brokenSrcs, setBrokenSrcs] = useState<Set<string>>(new Set());
  const markBroken = (src: string) => setBrokenSrcs((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));

  const capFor = (slot: DocSlot) => (slot === "redContract" ? CONTRACT_IMG_CAP : DOC_IMG_CAP);

  const addFiles = (slot: DocSlot, files: FileList | null) => {
    if (!files) return;
    const available = capFor(slot) - (valueRef.current[slot]?.length ?? 0);
    if (available <= 0) return;
    const selected = Array.from(files).filter((file) => file.type.startsWith("image/")).slice(0, available);
    if (!selected.length) return;
    setUploading(true);
    // Dùng allSettled: nếu 1 ảnh lỗi (ví dụ HEIC không đọc được), các ảnh KHÁC vẫn được thêm
    // đầy đủ bình thường — không để 1 ảnh lỗi làm mất/chặn toàn bộ các ảnh còn lại.
    Promise.allSettled(selected.map((file) => uploadDocumentImage(file, language)))
      .then((results) => {
        const okUrls: string[] = [];
        let failCount = 0;
        let firstFailMessage = "";
        for (const result of results) {
          if (result.status === "fulfilled") {
            okUrls.push(result.value);
          } else {
            failCount += 1;
            if (!firstFailMessage) firstFailMessage = String(result.reason?.message || result.reason || "");
          }
        }
        if (okUrls.length) {
          const merged = { ...valueRef.current, [slot]: [...valueRef.current[slot], ...okUrls] };
          valueRef.current = merged;
          onChange(merged);
        }
        if (failCount > 0) {
          pushToast(
            failCount === 1
              ? firstFailMessage || t.docErrSingleFail
              : fillTemplate(t.docErrMultiFail, { n: failCount }),
            "warning",
          );
        }
      })
      .finally(() => setUploading(false));
  };

  const remove = (slot: DocSlot, index: number) => {
    const current = valueRef.current[slot] ?? [];
    const removedUrl = current[index];
    const merged = { ...valueRef.current, [slot]: current.filter((_, i) => i !== index) };
    valueRef.current = merged;
    onChange(merged);
    if (removedUrl) deleteDocumentImage(removedUrl);
  };
  const open = (src: string, label: string) => { setActive({ src, label }); setScale(1); setRotation(0); setOffset({ x: 0, y: 0 }); };
  const close = () => { setActive(null); setDrag(null); setRotation(0); };

  // CCCD dùng riêng 2 ô cố định: chỉ số 0 = mặt trước, chỉ số 1 = mặt sau — không để chung
  // một ô tải nhiều ảnh (dễ nhầm/ghi đè), đảm bảo cả 2 mặt luôn được thu thập tách biệt.
  const setCccdSide = (side: 0 | 1, files: FileList | null) => {
    if (!files || !files[0]) return;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, 2);
    if (!picked.length) return;
    setUploading(true);
    const currentCccd = valueRef.current.cccd ?? [];
    // Nếu chọn 2 ảnh cùng lúc: ảnh 1 vào ô đang chọn, ảnh 2 vào ô còn lại — không bỏ sót ảnh nào.
    const targets: Array<{ side: 0 | 1; file: File }> = picked.map((file, i) => ({ side: (i === 0 ? side : side === 0 ? 1 : 0) as 0 | 1, file }));
    Promise.allSettled(targets.map((target) => uploadDocumentImage(target.file, language)))
      .then((results) => {
        const next = [...valueRef.current.cccd ?? currentCccd];
        while (next.length < 2) next.push("");
        let firstError = "";
        results.forEach((result, i) => {
          if (result.status === "fulfilled") {
            const previousUrl = next[targets[i].side];
            if (previousUrl) deleteDocumentImage(previousUrl);
            next[targets[i].side] = result.value;
          } else if (!firstError) {
            firstError = String(result.reason?.message || result.reason || t.docErrGenericSelect);
          }
        });
        const merged = { ...valueRef.current, cccd: next.filter((v, i) => i < 2 || v) };
        valueRef.current = merged;
        onChange(merged);
        if (firstError) pushToast(firstError, "warning");
      })
      .catch((err) => {
        pushToast(String(err?.message || err || t.docErrGenericSelect), "warning");
      })
      .finally(() => setUploading(false));
  };
  const removeCccdSide = (side: 0 | 1) => {
    const currentCccd = valueRef.current.cccd ?? [];
    const removedUrl = currentCccd[side];
    const next = [...currentCccd];
    if (side < next.length) next[side] = "";
    const merged = { ...valueRef.current, cccd: next };
    valueRef.current = merged;
    onChange(merged);
    if (removedUrl) deleteDocumentImage(removedUrl);
  };

  const docSlotLabels: Record<DocSlot, string> = {
    cccd: t.attachCccdLabel, birthCert: t.docLabelBirthCert, deathCert: t.docLabelDeathCert,
    redContract: t.docLabelRedContract, personalCert: t.docLabelPersonalCert,
  };

  return <div className="space-y-4 rounded-2xl border border-border bg-muted/30 p-4">
  <div><h3 className="pl-title-purple font-bold">{t.attachTitle}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{t.attachDesc}</p></div>
  {uploading && <p className="text-xs font-medium text-primary">{t.attachProcessing}</p>}

    {/* CCCD: 2 ô riêng biệt bắt buộc — Mặt trước và Mặt sau, không chung 1 ô để tránh mất mặt sau */}
    {requiredSlots.includes("cccd") && <div className="space-y-2">
      <label className="pl-title-purple block text-sm font-semibold">{t.attachCccdLabel}</label>
      <div className="grid grid-cols-2 gap-2">
        {([0, 1] as const).map((side) => {
          const src = safeValue.cccd[side];
          const sideLabel = side === 0 ? t.attachFront : t.attachBack;
          return <div key={side} className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">{sideLabel}</p>
            {src ? <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-background">
              {brokenSrcs.has(src) ? <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-destructive/10 p-2 text-center text-[11px] font-medium text-destructive">
                <span>{t.attachErrorReload}</span>
              </div> : <button type="button" className="h-full w-full" onClick={() => open(src, `${t.attachCccdLabel} - ${sideLabel}`)}><img src={src} alt={`${t.attachCccdLabel} - ${sideLabel}`} className="h-full w-full object-cover" onError={() => markBroken(src)} /></button>}
              <button type="button" aria-label={t.attachDeletePhoto} onClick={() => removeCccdSide(side)} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-sm font-bold text-destructive-foreground">×</button>
            </div> : <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-primary/50 bg-background text-center text-xs text-muted-foreground">
              <span>{side === 0 ? t.attachCaptureFront : t.attachCaptureBack}</span>
              <input disabled={uploading} type="file" accept="image/*" multiple className="hidden" onChange={(event) => { setCccdSide(side, event.target.files); event.currentTarget.value = ""; }} />
            </label>}
          </div>;
        })}
      </div>
      <p className="text-xs text-muted-foreground">{fillTemplate(t.attachSidesUploaded, { n: safeValue.cccd.filter(Boolean).length })}</p>
    </div>}

    {DOCUMENT_SLOTS.filter((slot) => slot !== "cccd" && requiredSlots.includes(slot)).map((slot) => <div key={slot} className="space-y-2">
      <label className="pl-title-purple block text-sm font-semibold">{docSlotLabels[slot]}</label>
      <input disabled={uploading || safeValue[slot].length >= capFor(slot)} type="file" accept="image/*" multiple className="block w-full rounded-xl border border-dashed border-primary/50 bg-background p-2 text-sm text-foreground disabled:opacity-60" onChange={(event) => { addFiles(slot, event.target.files); event.currentTarget.value = ""; }} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {safeValue[slot].map((src, index) => <div key={`${slot}-${index}-${src.slice(-12)}`} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-background">
          {brokenSrcs.has(src) ? <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-destructive/10 p-1 text-center text-[10px] font-medium text-destructive">
            <span>{t.attachErrorReload}</span>
          </div> : <button type="button" className="h-full w-full" onClick={() => open(src, fillTemplate(t.attachPhotoN, { n: index + 1 }))}><img src={src} alt={`${docSlotLabels[slot]} ${index + 1}`} className="h-full w-full object-cover" onError={() => markBroken(src)} /></button>}
          <button type="button" aria-label={t.attachDeletePhoto} onClick={() => remove(slot, index)} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-sm font-bold text-destructive-foreground">×</button>
        </div>)}
      </div>
      <p className="text-xs text-muted-foreground">{fillTemplate(t.attachPhotosCount, { n: safeValue[slot].length, cap: capFor(slot) })}</p>
    </div>)}
    {active && <div className="fixed inset-0 z-[9999] flex flex-col bg-neutral-200" role="dialog" aria-modal="true">
      <div className="flex flex-wrap justify-end gap-2 border-b border-black/10 bg-white/70 p-4">
        <button type="button" onClick={() => setScale((n) => Math.min(4, n + .25))} className="rounded-lg bg-black/5 px-4 py-2 text-xl font-semibold text-foreground">{t.viewerZoomIn}</button>
        <button type="button" onClick={() => setScale((n) => Math.max(.5, n - .25))} className="rounded-lg bg-black/5 px-4 py-2 text-xl font-semibold text-foreground">{t.viewerZoomOut}</button>
        <button type="button" onClick={() => setRotation((n) => n + 90)} className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold text-foreground">{t.viewerRotate}</button>
        <button type="button" onClick={() => { setScale(1); setRotation(0); setOffset({ x: 0, y: 0 }); }} className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold text-foreground">{t.viewerReset}</button>
        <a href={active.src} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold text-foreground" aria-label={t.adminViewOriginalAria}>{t.adminViewOriginal}</a>
        <button type="button" onClick={close} className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold text-foreground">{t.viewerClose}</button>
      </div>
      <div
        className="relative overflow-hidden touch-none bg-neutral-200"
        style={{ width: "100%", height: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}
        onPointerDown={(event) => setDrag({ x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y })} onPointerMove={(event) => { if (drag) setOffset({ x: drag.ox + event.clientX - drag.x, y: drag.oy + event.clientY - drag.y }); }} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)} onWheel={(event) => { event.preventDefault(); setScale((n) => Math.max(.5, Math.min(4, n + (event.deltaY < 0 ? .25 : -.25)))); }}>
          {brokenSrcs.has(active.src) ? <div className="flex flex-col items-center gap-2 rounded-xl bg-white px-6 py-8 text-center text-sm font-medium text-destructive shadow-lg">
            <span>{t.viewerCantDisplay}</span>
            <span className="text-xs text-muted-foreground">{t.viewerCantDisplayHint}</span>
          </div> : <img
            src={active.src}
            alt={active.label}
            onError={() => markBroken(active.src)}
            className="select-none bg-white shadow-lg"
            style={{
              width: "100%",
              maxWidth: "95vw",
              maxHeight: "85vh",
              objectFit: "contain",
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale}) rotate(${rotation}deg)`,
              touchAction: "none",
              imageRendering: "auto",
              WebkitBackfaceVisibility: "hidden",
            }}
          />}
      </div>
    </div>}
  </div>;
}


function personToBeneficiary(person: Person): Beneficiary {
  return {
    name: (person?.name ?? "").trim(),
    phone: (person?.phone ?? "").trim(),
    gmail: (person?.email ?? "").trim(),
    address: (person?.address ?? "").trim(),
    piAccount: (person?.piAccount ?? "").trim(),
    piWallet: (person?.wallet ?? "").trim(),
    cccd: "",
    kin: [],
  };
}

export function CreateScreen() {
  const { submitWill, pushToast, language, willDraft, saveWillDraft, clearWillDraft } = usePilegacy();
  const t = translations[language];
  const { requestAd } = useAdGate();
  const OPTIONS = optionsFor(language);
  const [step, setStep] = useState<Step>("start");
  const [profileType, setProfileType] = useState<ProfileType | null>(null);
  const [heir, setHeir] = useState<Person>(emptyPerson);
  const [beneficiary, setBeneficiary] = useState<Person>(emptyPerson);
  const [documents, setDocuments] = useState<DocsBlob>(emptyDocuments);
  const [piAmount, setPiAmount] = useState("");
  const [faceVerificationComplete, setFaceVerificationComplete] = useState(false);
  const [faceVerificationVideo, setFaceVerificationVideo] = useState<Blob | null>(null);
  const [faceSnapshot, setFaceSnapshot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [beneficiarySignatureName, setBeneficiarySignatureName] = useState("");
  const [beneficiarySignature, setBeneficiarySignature] = useState("");
  const [relativeSignatureName, setRelativeSignatureName] = useState("");
  const [relativeSignature, setRelativeSignature] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Khôi phục bản nháp (nếu có) đúng một lần khi màn hình mở ra — ảnh/chữ ký/video xác thực khuôn
  // mặt KHÔNG được khôi phục ở đây (quá nặng, không lưu trong bản nháp), chỉ các trường chữ nhẹ.
  const draftRestoredRef = useRef(false);
  useEffect(() => {
    if (draftRestoredRef.current) return;
    draftRestoredRef.current = true;
    if (!willDraft.savedAt) return;
    if (willDraft.profileType) setProfileType(willDraft.profileType as ProfileType);
    if (willDraft.heir.name || willDraft.heir.phone) setHeir(willDraft.heir as Person);
    if (willDraft.beneficiary.name || willDraft.beneficiary.phone) setBeneficiary(willDraft.beneficiary as Person);
    if (willDraft.piAmount) setPiAmount(willDraft.piAmount);
    if (willDraft.beneficiarySignatureName) setBeneficiarySignatureName(willDraft.beneficiarySignatureName);
    if (willDraft.relativeSignatureName) setRelativeSignatureName(willDraft.relativeSignatureName);
    if (willDraft.step === "heir" || willDraft.step === "beneficiary") setStep(willDraft.step);
    pushToast(t.createDraftRestoredToast ?? "Đã khôi phục hồ sơ đang soạn dở.", "info");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy một lần khi mở màn hình
  }, []);

  // Tự động lưu bản nháp mỗi khi các trường dạng chữ thay đổi — không chờ đến bước gửi duyệt cuối
  // cùng, để nếu thoát app/tải lại trang giữa chừng vẫn khôi phục lại được đúng thông tin đã nhập.
  useEffect(() => {
    if (!draftRestoredRef.current) return;
    if (!profileType) return;
    saveWillDraft({
      step,
      profileType,
      heir: heir as unknown as (typeof willDraft)["heir"],
      beneficiary: beneficiary as unknown as (typeof willDraft)["beneficiary"],
      piAmount,
      beneficiarySignatureName,
      relativeSignatureName,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, profileType, heir, beneficiary, piAmount, beneficiarySignatureName, relativeSignatureName]);

  const signaturesReady = Boolean(
    beneficiarySignatureName.trim() && beneficiarySignature && relativeSignatureName.trim() && relativeSignature
  );

  // Cô lập dữ liệu theo đúng loại hồ sơ đã chọn: mỗi loại hồ sơ (Thừa kế có hợp đồng, Thừa kế
  // không hợp đồng, Tặng cho có/không hợp đồng) là một hồ sơ hoàn toàn riêng biệt. Ngay khi
  // người dùng chọn một loại KHÁC với loại đã chọn trước đó, toàn bộ dữ liệu đã nhập cho loại cũ
  // (thông tin người thừa kế/thụ hưởng, tài liệu đính kèm, chữ ký, xác thực khuôn mặt) sẽ được
  // xóa sạch ngay lập tức — không để bất kỳ dữ liệu nào của loại hồ sơ trước lẫn/tràn sang loại
  // hồ sơ mới đang nhập.
  const currentForm: WillForm = profileType && profileType.endsWith("no_contract") ? "no_contract" : "contract";
  const currentType: WillType = profileType && profileType.startsWith("gift") ? "gift" : "inheritance";
  const prevProfileTypeRef = useRef<ProfileType | null>(null);
  useEffect(() => {
    if (!profileType) return;
    if (prevProfileTypeRef.current !== null && prevProfileTypeRef.current !== profileType) {
      setHeir(emptyPerson);
      setBeneficiary(emptyPerson);
      setDocuments(emptyDocuments);
      setPiAmount("");
      setFaceVerificationComplete(false);
      setFaceVerificationVideo(null);
      setFaceSnapshot("");
      setBeneficiarySignatureName("");
      setBeneficiarySignature("");
      setRelativeSignatureName("");
      setRelativeSignature("");
      setSubmitted(false);
    }
    prevProfileTypeRef.current = profileType;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ cần chạy lại khi loại hồ sơ đổi
  }, [profileType]);

  const handleSubmitReview = async () => {
    if (!profileType || submitting) return;
    setSubmitting(true);
    const [compressedBeneficiarySignature, compressedRelativeSignature] = await Promise.all([
      compressSignature(beneficiarySignature),
      compressSignature(relativeSignature),
    ]);
    submitWill({
      type: profileType.startsWith("gift") ? "gift" : "inheritance",
      form: profileType.endsWith("no_contract") ? "no_contract" : "contract",
      testator: personToBeneficiary(heir),
      beneficiary: personToBeneficiary(beneficiary),
      faceVerified: faceVerificationComplete,
      faceSnapshot,
      piAmount: piAmount.trim(),
      signatures: {
        beneficiaryName: beneficiarySignatureName.trim(),
        beneficiarySignature: compressedBeneficiarySignature,
        relativeName: relativeSignatureName.trim(),
        relativeSignature: compressedRelativeSignature,
      },
      docs: documents,
    });
    setSubmitting(false);
    setSubmitted(true);
    clearWillDraft();
    pushToast(t.createSubmittedToast, "success");
  };

  if (step === "face-verification") {
    return <FaceVerification 
      onComplete={(videoBlob, snapshot) => {
        setFaceVerificationVideo(videoBlob);
        setFaceSnapshot(snapshot);
        setFaceVerificationComplete(true);
        setStep("signatures");
      }}
      onCancel={() => setStep("beneficiary")}
    />;
  }

  const giftBeneficiaryLabel = profileType?.startsWith("gift") ? t.createSigPart1LabelGift : t.createSigPart1LabelInherit;
  const giftBeneficiaryNameLabel = profileType?.startsWith("gift") ? t.createSigPart1NameLabelGift : t.createSigPart1NameLabelInherit;

  return <main className="mx-auto min-h-screen max-w-md space-y-4 bg-background px-4 pb-24 pt-6">
    <header className="space-y-1"><p className="pl-brand-gold text-sm font-bold">PiLegacy</p><h1 className="pl-title-purple text-2xl font-bold">{t.createHeaderTitle}</h1><p className="text-sm leading-6 text-muted-foreground">{t.createHeaderDesc}</p></header>

    {step === "start" && <Card className="space-y-4">
      <div><h2 className="pl-title-purple text-lg font-bold">{t.createStartTitle}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{t.createStartDesc}</p></div>
      <div className="grid gap-3">{OPTIONS.map((option) => <button key={option.id} type="button" onClick={() => setProfileType(option.id)} className={`rounded-xl border p-4 text-left ${profileType === option.id ? "border-primary bg-primary/10" : "border-border bg-card"}`}><span className="pl-option-sky block font-semibold">{option.label}</span><span className="mt-1 block text-sm text-muted-foreground">{option.description}</span></button>)}</div>
      <Button full disabled={!profileType} onClick={() => requestAd(() => setStep("heir"))}>{t.createStartButton}</Button>
    </Card>}

  {step === "heir" && profileType && <Card className="space-y-4">
  <div><p className="text-xs font-semibold uppercase tracking-wide text-primary">{OPTIONS.find((item) => item.id === profileType)?.label}</p><h2 className="pl-title-purple mt-1 text-lg font-bold">{profileType.startsWith("gift") ? t.createHeirTitleGift : t.createHeirTitleInherit}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{profileType.startsWith("gift") ? t.createHeirDescGift : t.createHeirDescInherit}</p></div>
      <PersonFields value={heir} onChange={setHeir} language={language} />
      <div className="space-y-2"><Button full disabled={!valid(heir)} onClick={() => requestAd(() => setStep("beneficiary"))}>{t.createContinueButton}</Button><Button full variant="outline" onClick={() => setStep("start")}>{t.createBackButton}</Button></div>
    </Card>}

    {step === "beneficiary" && <Card className="space-y-4">
      <div><h2 className="pl-title-purple text-lg font-bold">{profileType?.startsWith("gift") ? t.createBeneficiaryTitleGift : t.createBeneficiaryTitleInherit}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{profileType?.startsWith("gift") ? t.createBeneficiaryDescGift : t.createBeneficiaryDescInherit}</p></div>
      <PersonFields value={beneficiary} onChange={setBeneficiary} language={language} />
      <Attachments value={documents} onChange={setDocuments} form={currentForm} type={currentType} language={language} />
              <Field
                label={profileType?.startsWith("gift") ? t.createPiAmountLabelGift : t.createPiAmountLabelInherit}
                required
                labelClassName="pl-title-purple"
              >
        <TextInput
          type="text"
          inputMode="decimal"
          placeholder={t.createPiAmountPlaceholder}
          value={piAmount}
          onChange={(event) => {
            // Chỉ giữ chữ số, dấu chấm và dấu phẩy khi gõ; input dạng number của trình
            // duyệt có thể âm thầm từ chối dấu phẩy trên một số bàn phím tiếng Việt,
            // nên dùng input văn bản và tự lọc để không mất ký tự người dùng vừa gõ.
            const next = event.target.value.replace(/[^0-9.,]/g, "");
            setPiAmount(next);
          }}
        />
      </Field>
      <FeeBreakdown amount={piAmount} language={language} />
      <div className="space-y-3">
        <div><h3 className="pl-title-purple font-bold">{t.createFaceVerifyTitle}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{t.createFaceVerifyDesc}</p></div>
        <Card className={`p-4 ${faceVerificationComplete ? "border-green-500 bg-green-50" : "border-border bg-muted/30"}`}>
          <div className="flex items-center gap-3">
            {faceVerificationComplete ? (
              <>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">✓</div>
                <p className="text-sm font-medium text-green-700">{t.createFaceVerifiedDone}</p>
              </>
            ) : (
              <>
                <div className="h-6 w-6 rounded-full border-2 border-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">{t.createFaceNotVerified}</p>
              </>
            )}
          </div>
        </Card>
        <Button full variant="outline" disabled={faceVerificationComplete} onClick={() => requestAd(() => setStep("face-verification"))}>
          {faceVerificationComplete ? t.createRescanButton : t.createStartScanButton}
        </Button>
      </div>
      {faceVerificationComplete && <div className="space-y-3">
        <div><h3 className="pl-title-purple font-bold">{t.createSigSectionTitle}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{t.createSigSectionDesc}</p></div>
        <SignaturePad label={giftBeneficiaryLabel} nameLabel={giftBeneficiaryNameLabel} name={beneficiarySignatureName} signature={beneficiarySignature} onNameChange={setBeneficiarySignatureName} onSignatureChange={setBeneficiarySignature} language={language} />
        <SignaturePad label={t.createSigPart2Label} nameLabel={t.createSigPart2NameLabel} name={relativeSignatureName} signature={relativeSignature} onNameChange={setRelativeSignatureName} onSignatureChange={setRelativeSignature} isRelativeField language={language} />
      </div>}
      <div className="space-y-2">
        <PaySubmitButton
          submitting={submitting}
          disabled={!valid(beneficiary) || !faceVerificationComplete || !beneficiarySignatureName.trim() || !beneficiarySignature || !relativeSignatureName.trim() || !relativeSignature || submitting}
          onSubmit={async () => {
            await handleSubmitReview();
            setStep("signatures");
          }}
        />
        <Button full variant="outline" disabled={submitting} onClick={() => setStep("heir")}>{t.createBackButton}</Button>
      </div>
    </Card>}

    {step === "signatures" && !submitted && <Card className="space-y-4">
<div><h2 className="pl-title-purple text-lg font-bold">{t.createSignaturesTitle}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{t.createSignaturesDesc}</p></div>
                <div><h3 className="pl-title-purple font-bold">{t.createFaceVerifiedBadge}</h3><p className="mt-1 text-xs leading-5 text-green-700">{t.createFaceVerifiedDone}</p></div>
                <div><h3 className="pl-title-purple font-bold">{t.createSigSectionTitle}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{t.createSigSectionDesc}</p></div>
      <SignaturePad label={giftBeneficiaryLabel} nameLabel={giftBeneficiaryNameLabel} name={beneficiarySignatureName} signature={beneficiarySignature} onNameChange={setBeneficiarySignatureName} onSignatureChange={setBeneficiarySignature} language={language} />
      <SignaturePad label={t.createSigPart2Label} nameLabel={t.createSigPart2NameLabel} name={relativeSignatureName} signature={relativeSignature} onNameChange={setRelativeSignatureName} onSignatureChange={setRelativeSignature} isRelativeField language={language} />

      <div className="space-y-2">
        <PaySubmitButton submitting={submitting} disabled={!signaturesReady || submitting} onSubmit={handleSubmitReview} />
        <Button full variant="outline" disabled={submitting} onClick={() => setStep("beneficiary")}>{t.createBackButton}</Button>
      </div>
    </Card>}

    {step === "signatures" && submitted && <Card className="space-y-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl font-bold text-white">✓</div>
      <div><h2 className="pl-title-purple text-lg font-bold">{t.createSubmittedTitle}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{t.createSubmittedDesc}</p></div>
      <Button full onClick={() => setStep("start")}>{t.createBackHomeButton}</Button>
    </Card>}

  </main>;
}

export default CreateScreen;
