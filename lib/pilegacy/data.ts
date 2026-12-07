// ===== PiLegacy — data model, constants, helpers, sanitizers =====

export type TabId = "home" | "create" | "dashboard" | "chat" | "admin" | "files";

export type WillType = "inheritance" | "gift"; // Thừa kế / Tặng cho
export type WillForm = "contract" | "no_contract"; // Có hợp đồng / Không hợp đồng
export type WillStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export interface Kin {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface Beneficiary {
  name: string;
  phone: string;
  gmail: string;
  address: string; // chỉ dùng cho Có hợp đồng
  piAccount: string;
  piWallet: string;
  cccd: string;
  kin: Kin[]; // chỉ dùng cho Không hợp đồng
}

export interface SignaturesData {
  beneficiaryName: string;
  beneficiarySignature: string; // ảnh chữ ký PNG (đã nén nhỏ)
  relativeName: string;
  relativeSignature: string; // ảnh chữ ký PNG (đã nén nhỏ)
}

export interface Will {
  id: string;
  type: WillType;
  form: WillForm;
  testator: Beneficiary;
  beneficiary: Beneficiary;
  faceVerified: boolean;
  faceSnapshot: string; // ảnh đại diện chụp từ lúc quét khuôn mặt (đã nén nhỏ)
  piAmount: string; // số lượng Pi muốn thừa kế/tặng cho (lưu dạng chuỗi để giữ đúng số thập phân người dùng nhập)
  signatures: SignaturesData;
  status: WillStatus;
  createdAt: number;
  submittedAt: number;
  approvedAt: number; // thời điểm được duyệt (mốc bắt đầu đếm ngược)
  lastCheckInAt: number; // lần điểm danh gần nhất
  transferTriggeredAt: number; // thời điểm hệ thống tự động kích hoạt quy trình chuyển giao (hết 30 ngày không điểm danh)
  transferCompletedAt: number; // thời điểm quản trị viên xác nhận đã thực hiện xong việc chuyển giao Pi
  rejectReason: string;
  // metadata tài liệu đã tải lên (số lượng theo từng loại)
  docCounts: {
    redContract: number;
    cccd: number;
    birthCert: number;
    personalCert: number;
    deathCert: number;
  };
}

export interface Profile {
  paid: boolean;
  piAccount: string;
  linkedAt: number;
}

// Bản nháp hồ sơ đang soạn dở — chỉ lưu thông tin dạng chữ nhẹ (KHÔNG lưu ảnh tài liệu/chữ ký/
// khuôn mặt ở đây vì chúng đã có khóa lưu trữ riêng và khá nặng). Mục tiêu là khôi phục lại đúng
// bước đang làm dở và các trường đã nhập, không bắt người dùng gõ lại từ đầu nếu thoát app giữa chừng.
export interface WillDraft {
  step: string;
  profileType: string;
  heir: Beneficiary;
  beneficiary: Beneficiary;
  piAmount: string;
  beneficiarySignatureName: string;
  relativeSignatureName: string;
  savedAt: number;
}

export function emptyWillDraft(): WillDraft {
  return {
    step: "",
    profileType: "",
    heir: emptyBeneficiary(),
    beneficiary: emptyBeneficiary(),
    piAmount: "",
    beneficiarySignatureName: "",
    relativeSignatureName: "",
    savedAt: 0,
  };
}

export function emptyBeneficiary(): Beneficiary {
  return {
    name: "",
    phone: "",
    gmail: "",
    address: "",
    piAccount: "",
    piWallet: "",
    cccd: "",
    kin: [],
  };
}

function sanitizeDraftKinList(raw: unknown): Kin[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, KIN_CAP).map((k) => {
    const r = (k ?? {}) as Record<string, unknown>;
    return {
      id: cleanStr(r.id, 40) || uid(),
      name: cleanStr(r.name, 120),
      relation: cleanStr(r.relation, 60),
      phone: cleanStr(r.phone, 30),
    };
  });
}

function sanitizeDraftBeneficiary(raw: unknown): Beneficiary {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    name: cleanStr(r.name, 120),
    phone: cleanStr(r.phone, 30),
    gmail: cleanStr(r.gmail, 120),
    address: cleanStr(r.address, 300),
    piAccount: cleanStr(r.piAccount, 80),
    piWallet: cleanStr(r.piWallet, 80),
    cccd: cleanStr(r.cccd, 30),
    kin: sanitizeDraftKinList(r.kin),
  };
}

export function sanitizeWillDraft(raw: unknown): WillDraft {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    step: cleanStr(r.step, 40),
    profileType: cleanStr(r.profileType, 40),
    heir: sanitizeDraftBeneficiary(r.heir),
    beneficiary: sanitizeDraftBeneficiary(r.beneficiary),
    piAmount: cleanStr(r.piAmount, 40),
    beneficiarySignatureName: cleanStr(r.beneficiarySignatureName, 120),
    relativeSignatureName: cleanStr(r.relativeSignatureName, 120),
    savedAt: typeof r.savedAt === "number" ? r.savedAt : 0,
  };
}

export function willDraftToBlob(d: WillDraft): Record<string, unknown> {
  return { ...d };
}

export function isWillDraftEmpty(d: WillDraft): boolean {
  return (
    !d.profileType &&
    !d.heir.name &&
    !d.heir.phone &&
    !d.beneficiary.name &&
    !d.beneficiary.phone &&
    !d.piAmount &&
    !d.beneficiarySignatureName &&
    !d.relativeSignatureName
  );
}

export interface Toast {
  id: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
}

// ---- Keys / caps ----
export const KEY_PROFILE = "pilegacy.profile";
export const KEY_WILL = "pilegacy.will";
// Mỗi loại tài liệu có 1 khóa lưu trữ RIÊNG (không dùng chung 1 khóa cho tất cả loại giấy tờ).
// Nhờ vậy mỗi loại giấy tờ có ngân sách 64KB riêng, không còn cạnh tranh dung lượng với loại khác
// (trước đây dùng chung 1 khóa "pilegacy.docs" nên khi tải nhiều ảnh, phần lớn ảnh bị cắt bớt âm thầm).
export const DOC_SLOT_KEYS: Record<DocSlot, string> = {
  redContract: "pilegacy.docs.contract",
  cccd: "pilegacy.docs.cccd",
  birthCert: "pilegacy.docs.birth",
  personalCert: "pilegacy.docs.personal",
  deathCert: "pilegacy.docs.death",
};
export const KEY_DOCS = "pilegacy.docs"; // khóa cũ, chỉ đọc để tương thích hồ sơ đã lưu trước đây
// Bản nháp hồ sơ đang soạn dở (trước khi bấm "Gửi duyệt") — lưu riêng để nếu người dùng thoát app
// hoặc tải lại trang giữa chừng, toàn bộ thông tin đã nhập (người thừa kế, người thụ hưởng, số Pi,
// bước đang ở...) vẫn còn nguyên khi quay lại, thay vì mất trắng vì chỉ nằm trong state tạm của trang.
export const KEY_WILL_DRAFT = "pilegacy.will.draft";

export const KIN_CAP = 12;
export const DOC_IMG_CAP = 6; // tài liệu thông thường tối đa 6 ảnh
export const CONTRACT_IMG_CAP = 10; // hợp đồng có thể tải tối đa 10 ảnh
// Ngân sách MỖI loại giấy tờ (không còn ngân sách chung cho tất cả) — rất rộng so với
// nhu cầu thật (10 ảnh x ~2.5KB base64 ≈ 25KB, vẫn dưới xa giới hạn 64KB/khóa).
export const DOC_SLOT_BUDGET = 60000;
export const NAME_MAX = 80;
export const TEXT_MAX = 200;
export const FACE_SNAPSHOT_CAP = 30000; // ảnh đại diện khuôn mặt, đã nén nhỏ
export const SIGNATURE_CAP = 20000; // mỗi ảnh chữ ký, đã nén nhỏ

export const CYCLE_DAYS = 30; // Không thu phí; chỉ là chu kỳ nhắc xác thực.
export const CYCLE_MS = CYCLE_DAYS * 24 * 60 * 60 * 1000;

export const APP_NAME = "PiLegacy";
export const APP_TAGLINE = "Di chúc điện tử & thừa kế tài sản Pi";

// ---- Labels ----
export const TYPE_LABEL: Record<WillType, string> = {
  inheritance: "Thừa kế",
  gift: "Tặng cho",
};
export const FORM_LABEL: Record<WillForm, string> = {
  contract: "Có hợp đồng",
  no_contract: "Không hợp đồng",
};
export const STATUS_LABEL: Record<WillStatus, string> = {
  draft: "Nháp",
  pending: "Đang chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Bị từ chối",
  cancelled: "Đã hủy",
};

// ---- Language-aware labels (used when English is selected) ----
import type { Language } from "./i18n";

const TYPE_LABEL_EN: Record<WillType, string> = {
  inheritance: "Inheritance",
  gift: "Gift",
};
const FORM_LABEL_EN: Record<WillForm, string> = {
  contract: "With contract",
  no_contract: "No contract",
};
const STATUS_LABEL_EN: Record<WillStatus, string> = {
  draft: "Draft",
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function typeLabel(language: Language, type: WillType): string {
  return language === "en" ? TYPE_LABEL_EN[type] : TYPE_LABEL[type];
}
export function formLabel(language: Language, form: WillForm): string {
  return language === "en" ? FORM_LABEL_EN[form] : FORM_LABEL[form];
}
export function statusLabel(language: Language, status: WillStatus): string {
  return language === "en" ? STATUS_LABEL_EN[status] : STATUS_LABEL[status];
}
export const STATUS_TONE: Record<
  WillStatus,
  "info" | "success" | "warning" | "error" | "neutral"
> = {
  draft: "neutral",
  pending: "warning",
  approved: "success",
  rejected: "error",
  cancelled: "neutral",
};

// ---- Doc slots (tài liệu tải lên theo hình thức) ----
export type DocSlot = "redContract" | "cccd" | "birthCert" | "personalCert" | "deathCert";
export const DOC_LABEL: Record<DocSlot, string> = {
  redContract: "Hợp đồng có dấu đỏ",
  cccd: "Ảnh CCCD 2 mặt (mặt trước và mặt sau)",
  birthCert: "Ảnh giấy khai sinh",
  personalCert: "Ảnh giấy tờ nhân thân",
  deathCert: "Giấy chứng tử",
};
const DOC_LABEL_EN: Record<DocSlot, string> = {
  redContract: "Stamped contract",
  cccd: "ID card photo, both sides (front and back)",
  birthCert: "Birth certificate photo",
  personalCert: "Personal identification document photo",
  deathCert: "Death certificate",
};
export function docLabel(language: Language, slot: DocSlot): string {
  return language === "en" ? DOC_LABEL_EN[slot] : DOC_LABEL[slot];
}

export interface DocsBlob {
  redContract: string[];
  cccd: string[];
  birthCert: string[];
  personalCert: string[];
  deathCert: string[];
}

// ---- Helpers ----
export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
export function clampNum(v: unknown, min: number, max: number, def = 0): number {
  const n = typeof v === "number" && Number.isFinite(v) ? v : def;
  return Math.max(min, Math.min(max, n));
}
export function cleanStr(v: unknown, max = TEXT_MAX): string {
  if (typeof v !== "string") return "";
  // loại bỏ ký tự điều khiển và < >
  return v
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .slice(0, max)
    .trim();
}
export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
export function isValidPhone(v: string): boolean {
  const digits = v.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

export function formatDate(ts: number): string {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}
export function formatDateTime(ts: number): string {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}
export function maskAccount(v: string): string {
  const s = cleanStr(v, NAME_MAX);
  if (s.length <= 3) return s;
  return s.slice(0, 3) + "•".repeat(Math.min(6, s.length - 3));
}

// ---- Countdown ----
export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
  remainingMs: number;
}
export function countdownFor(will: Will | null, now: number): CountdownParts {
  const base = will && will.status === "approved" ? will.lastCheckInAt || will.approvedAt : 0;
  if (!will || will.status !== "approved" || !base) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: false, remainingMs: 0 };
  }
  const end = base + CYCLE_MS;
  const remainingMs = Math.max(0, end - now);
  const expired = remainingMs <= 0;
  const total = Math.floor(remainingMs / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    expired,
    remainingMs,
  };
}
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

// ---- Empty builders ----
export function emptyDocs(): DocsBlob {
  return { redContract: [], cccd: [], birthCert: [], personalCert: [], deathCert: [] };
}
export function emptyDocCounts(): Will["docCounts"] {
  return { redContract: 0, cccd: 0, birthCert: 0, personalCert: 0, deathCert: 0 };
}
export function emptySignatures(): SignaturesData {
  return { beneficiaryName: "", beneficiarySignature: "", relativeName: "", relativeSignature: "" };
}

// ---- KYC (Xác minh danh tính) ----
export type KycStatus = "none" | "pending" | "approved" | "rejected";
export type KycDocType = "cccd" | "driverLicense" | "passport";
export const KYC_DOC_TYPE_LABEL: Record<KycDocType, string> = {
  cccd: "CCCD / CMND",
  driverLicense: "Bằng lái xe",
  passport: "Hộ chiếu",
};
export const KYC_STATUS_LABEL: Record<KycStatus, string> = {
  none: "Chưa xác minh",
  pending: "Đang chờ duyệt",
  approved: "Đã xác minh",
  rejected: "Bị từ chối",
};
const KYC_DOC_TYPE_LABEL_EN: Record<KycDocType, string> = {
  cccd: "ID card",
  driverLicense: "Driver's license",
  passport: "Passport",
};
const KYC_STATUS_LABEL_EN: Record<KycStatus, string> = {
  none: "Not verified",
  pending: "Pending review",
  approved: "Verified",
  rejected: "Rejected",
};
export function kycDocTypeLabel(language: Language, type: KycDocType): string {
  return language === "en" ? KYC_DOC_TYPE_LABEL_EN[type] : KYC_DOC_TYPE_LABEL[type];
}
export function kycStatusLabel(language: Language, status: KycStatus): string {
  return language === "en" ? KYC_STATUS_LABEL_EN[status] : KYC_STATUS_LABEL[status];
}
export interface KycData {
  fullName: string;
  dob: string; // yyyy-mm-dd
  country: string;
  address: string;
  docType: KycDocType;
  docNumber: string;
  docExpiry: string; // yyyy-mm-dd
  frontImage: string;
  backImage: string;
  selfieImage: string;
  status: KycStatus;
  submittedAt: number;
  rejectReason: string;
}
export const KEY_KYC = "pilegacy.kyc";
// 3 ảnh + vài trường chữ ngắn — mỗi ảnh tối đa ~18KB vẫn nằm an toàn dưới 64KB/khóa.
export const KYC_IMG_CAP = 18000;
export function emptyKyc(): KycData {
  return {
    fullName: "",
    dob: "",
    country: "",
    address: "",
    docType: "cccd",
    docNumber: "",
    docExpiry: "",
    frontImage: "",
    backImage: "",
    selfieImage: "",
    status: "none",
    submittedAt: 0,
    rejectReason: "",
  };
}
const KYC_DOC_TYPES: KycDocType[] = ["cccd", "driverLicense", "passport"];
const KYC_STATUSES: KycStatus[] = ["none", "pending", "approved", "rejected"];
export function sanitizeKyc(raw: unknown): KycData {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    fullName: cleanStr(o.fullName, NAME_MAX),
    dob: cleanStr(o.dob, 20),
    country: cleanStr(o.country, NAME_MAX),
    address: cleanStr(o.address, TEXT_MAX),
    docType: KYC_DOC_TYPES.includes(o.docType as KycDocType) ? (o.docType as KycDocType) : "cccd",
    docNumber: cleanStr(o.docNumber, 40),
    docExpiry: cleanStr(o.docExpiry, 20),
    frontImage: sanitizeImageField(o.frontImage, KYC_IMG_CAP),
    backImage: sanitizeImageField(o.backImage, KYC_IMG_CAP),
    selfieImage: sanitizeImageField(o.selfieImage, KYC_IMG_CAP),
    status: KYC_STATUSES.includes(o.status as KycStatus) ? (o.status as KycStatus) : "none",
    submittedAt: clampNum(o.submittedAt, 0, 1e15, 0),
    rejectReason: cleanStr(o.rejectReason, TEXT_MAX),
  };
}
export function kycToBlob(k: KycData): Record<string, unknown> {
  return JSON.parse(JSON.stringify(k));
}
export function sanitizeImageField(v: unknown, capChars: number): string {
  if (typeof v !== "string") return "";
  // Ảnh lưu trên Custom Storage Node / Vercel Blob là URL HTTPS ngắn; ảnh cũ vẫn là Base64.
  if (v.startsWith("https://")) return v.length <= 2048 ? v : "";
  if (!v.startsWith("data:image/")) return "";
  if (v.length > capChars) return "";
  return v;
}
// ---- Thông báo (Notifications) ----
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: number;
  read: boolean;
}
export const KEY_NOTIFICATIONS = "pilegacy.notifications";
export const NOTIFICATIONS_MAX = 20;
export function emptyNotifications(): NotificationItem[] {
  return [];
}
export function sanitizeNotifications(raw: unknown): NotificationItem[] {
  if (!Array.isArray(raw)) return [];
  const items: NotificationItem[] = [];
  for (const entry of raw.slice(0, NOTIFICATIONS_MAX)) {
    const o = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const id = cleanStr(o.id, 40);
    if (!id) continue;
    items.push({
      id,
      title: cleanStr(o.title, 80),
      message: cleanStr(o.message, TEXT_MAX),
      createdAt: clampNum(o.createdAt, 0, 1e15, 0),
      read: Boolean(o.read),
    });
  }
  return items;
}
export function notificationsToBlob(items: NotificationItem[]): Record<string, unknown> {
  return { items: JSON.parse(JSON.stringify(items)) };
}

function sanitizeSignatures(raw: unknown): SignaturesData {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    beneficiaryName: cleanStr(o.beneficiaryName, NAME_MAX),
    beneficiarySignature: sanitizeImageField(o.beneficiarySignature, SIGNATURE_CAP),
    relativeName: cleanStr(o.relativeName, TEXT_MAX),
    relativeSignature: sanitizeImageField(o.relativeSignature, SIGNATURE_CAP),
  };
}

// ---- Sanitizers ----
export function sanitizeProfile(raw: unknown): Profile {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    paid: o.paid === true,
    piAccount: cleanStr(o.piAccount, NAME_MAX),
    linkedAt: clampNum(o.linkedAt, 0, 1e15, 0),
  };
}
export function profileToBlob(p: Profile): Record<string, unknown> {
  return { paid: p.paid, piAccount: p.piAccount, linkedAt: p.linkedAt };
}

function sanitizeKin(raw: unknown): Kin | null {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const name = cleanStr(o.name, NAME_MAX);
  if (!name) return null;
  return {
    id: cleanStr(o.id, 32) || uid(),
    name,
    relation: cleanStr(o.relation, NAME_MAX),
    phone: cleanStr(o.phone, 40),
  };
}

const WILL_TYPES: WillType[] = ["inheritance", "gift"];
const WILL_FORMS: WillForm[] = ["contract", "no_contract"];
const WILL_STATUSES: WillStatus[] = [
  "draft",
  "pending",
  "approved",
  "rejected",
  "cancelled",
];

export function sanitizeWill(raw: unknown): Will | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (!o.id) return null;
  const b = (o.beneficiary && typeof o.beneficiary === "object"
    ? o.beneficiary
    : {}) as Record<string, unknown>;
  const kinRaw = Array.isArray(b.kin) ? b.kin : [];
  const kin: Kin[] = [];
  for (const k of kinRaw) {
    const sk = sanitizeKin(k);
    if (sk) kin.push(sk);
    if (kin.length >= KIN_CAP) break;
  }
  const dc = (o.docCounts && typeof o.docCounts === "object"
    ? o.docCounts
    : {}) as Record<string, unknown>;
  return {
    id: cleanStr(o.id, 32),
    type: WILL_TYPES.includes(o.type as WillType) ? (o.type as WillType) : "inheritance",
    form: WILL_FORMS.includes(o.form as WillForm) ? (o.form as WillForm) : "no_contract",
    beneficiary: {
      name: cleanStr(b.name, NAME_MAX),
      phone: cleanStr(b.phone, 40),
      gmail: cleanStr(b.gmail, NAME_MAX),
      address: cleanStr(b.address, TEXT_MAX),
      piAccount: cleanStr(b.piAccount, NAME_MAX),
      piWallet: cleanStr(b.piWallet, 120),
      cccd: cleanStr(b.cccd, 40),
      kin,
    },
    faceVerified: o.faceVerified === true,
    faceSnapshot: sanitizeImageField(o.faceSnapshot, FACE_SNAPSHOT_CAP),
    piAmount: cleanStr(o.piAmount, 40),
    signatures: sanitizeSignatures(o.signatures),
    status: WILL_STATUSES.includes(o.status as WillStatus)
      ? (o.status as WillStatus)
      : "pending",
    createdAt: clampNum(o.createdAt, 0, 1e15, 0),
    submittedAt: clampNum(o.submittedAt, 0, 1e15, 0),
    approvedAt: clampNum(o.approvedAt, 0, 1e15, 0),
    lastCheckInAt: clampNum(o.lastCheckInAt, 0, 1e15, 0),
    transferTriggeredAt: clampNum(o.transferTriggeredAt, 0, 1e15, 0),
    transferCompletedAt: clampNum(o.transferCompletedAt, 0, 1e15, 0),
    rejectReason: cleanStr(o.rejectReason, TEXT_MAX),
    docCounts: {
      redContract: clampNum(dc.redContract, 0, CONTRACT_IMG_CAP, 0),
      cccd: clampNum(dc.cccd, 0, DOC_IMG_CAP, 0),
      deathCert: clampNum(dc.deathCert, 0, DOC_IMG_CAP, 0),
      birthCert: clampNum(dc.birthCert, 0, DOC_IMG_CAP, 0),
      personalCert: clampNum(dc.personalCert, 0, DOC_IMG_CAP, 0),
    },
  };
}
export function willToBlob(w: Will): Record<string, unknown> {
  return JSON.parse(JSON.stringify(w));
}

// Ảnh tài liệu giờ được lưu dưới dạng đường dẫn Vercel Blob (https://...) thay vì chuỗi base64
// nhúng thẳng vào hồ sơ — nhờ vậy ảnh không còn bị giới hạn bởi dung lượng 64KB/khóa của hồ sơ Pi
// và giữ được gần như nguyên vẹn chất lượng gốc. Vẫn chấp nhận "data:image/" để các hồ sơ đã lưu
// từ trước (theo cách cũ) tiếp tục hiển thị được bình thường.
function isDocImageRef(v: unknown): v is string {
  return typeof v === "string" && (v.startsWith("data:image/") || v.startsWith("https://"));
}
function sanitizeImgList(raw: unknown, cap = DOC_IMG_CAP): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const v of raw) {
    if (isDocImageRef(v)) out.push(v);
    if (out.length >= cap) break;
  }
  return out;
}
// CCCD dùng ĐÚNG 2 vị trí cố định: chỉ số 0 = mặt trước, chỉ số 1 = mặt sau. Một mặt chưa
// tải sẽ được giữ là chuỗi rỗng "" để CHIẾM ĐÚNG vị trí của nó. Nếu lọc bỏ chuỗi rỗng như
// sanitizeImgList (dùng cho các loại giấy tờ dạng danh sách tự do), ảnh mặt sau sẽ bị dồn lên
// vị trí mặt trước ngay khi tải lại dữ liệu — đây là nguyên nhân thật của lỗi "CCCD chỉ hiện
// 1 ảnh / hiện sai mặt". Luôn trả về đúng 2 phần tử, giữ nguyên vị trí.
function sanitizeCccdPair(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : [];
  return [isDocImageRef(list[0]) ? list[0] : "", isDocImageRef(list[1]) ? list[1] : ""];
}
export function sanitizeDocs(raw: unknown): DocsBlob {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    redContract: sanitizeImgList(o.redContract, CONTRACT_IMG_CAP),
    cccd: sanitizeCccdPair(o.cccd),
    deathCert: sanitizeImgList(o.deathCert),
    birthCert: sanitizeImgList(o.birthCert),
    personalCert: sanitizeImgList(o.personalCert),
  };
}
export function docsToBlob(d: DocsBlob): Record<string, unknown> {
  return {
    redContract: d.redContract,
    cccd: d.cccd,
    deathCert: d.deathCert,
    birthCert: d.birthCert,
    personalCert: d.personalCert,
  };
}
// ---- Per-slot doc storage (mỗi loại giấy tờ 1 khóa riêng, không cạnh tranh dung lượng) ----
export function sanitizeDocSlotList(raw: unknown, slot: DocSlot): string[] {
  const arr = Array.isArray(raw) ? raw : (raw as Record<string, unknown> | null)?.items;
  // CCCD phải giữ đúng 2 vị trí cố định (mặt trước/mặt sau) — không lọc bỏ chuỗi rỗng, xem
  // ghi chú chi tiết tại sanitizeCccdPair (đây là nguyên nhân gốc gây mất/lệch ảnh mặt CCCD).
  if (slot === "cccd") return sanitizeCccdPair(arr);
  const cap = slot === "redContract" ? CONTRACT_IMG_CAP : DOC_IMG_CAP;
  return sanitizeImgList(arr, cap);
}
export function docSlotToBlob(list: string[]): Record<string, unknown> {
  return { items: list };
}
export function docSlotByteSize(list: string[]): number {
  try {
    return JSON.stringify({ items: list }).length;
  } catch {
    return 0;
  }
}
export function trimDocSlotToBudget(list: string[]): string[] {
  let out = list;
  let guard = 0;
  while (docSlotByteSize(out) > DOC_SLOT_BUDGET && out.length > 0 && guard < 20) {
    out = out.slice(0, out.length - 1);
    guard++;
  }
  return out;
}
export function docsByteSize(d: DocsBlob): number {
  try {
    return JSON.stringify(d).length;
  } catch {
    return 0;
  }
}

// Field requirements per loại hồ sơ + hình thức
export function requiredDocsFor(form: WillForm, type?: WillType): DocSlot[] {
  if (form === "contract") return ["redContract", "cccd"];
  // Tặng cho không hợp đồng: không cần Giấy chứng tử (chỉ dùng cho thừa kế),
  // thay bằng Giấy tờ thân nhân (hỗ trợ tải nhiều ảnh: khai sinh/kết hôn/con nuôi...).
  // Bổ sung thêm Giấy khai sinh riêng theo yêu cầu.
  if (type === "gift") return ["cccd", "birthCert", "personalCert"];
  return ["deathCert", "birthCert", "cccd", "personalCert"];
}
