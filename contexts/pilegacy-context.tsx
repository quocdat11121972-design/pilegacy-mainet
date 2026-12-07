"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import type { SDKLiteInstance } from "@/lib/sdklite-types";
import { LANGUAGE_KEY, languageFromBlob, languageToBlob, type Language } from "@/lib/pilegacy/i18n";
import {
  KEY_PROFILE,
  KEY_WILL,
  KEY_DOCS,
  DOC_SLOT_KEYS,
  CYCLE_MS,
  sanitizeProfile,
  profileToBlob,
  sanitizeWill,
  willToBlob,
  sanitizeDocs,
  sanitizeDocSlotList,
  docSlotToBlob,
  trimDocSlotToBudget,
  emptyDocs,
  emptySignatures,
  KEY_KYC,
  sanitizeKyc,
  kycToBlob,
  emptyKyc,
  KEY_NOTIFICATIONS,
  sanitizeNotifications,
  emptyNotifications,
  NOTIFICATIONS_MAX,
  countdownFor,
  uid,
  cleanStr,
  KEY_WILL_DRAFT,
  emptyWillDraft,
  sanitizeWillDraft,
  willDraftToBlob,
  isWillDraftEmpty,
  type Profile,
  type Will,
  type WillType,
  type WillForm,
  type Beneficiary,
  type DocsBlob,
  type DocSlot,
  type SignaturesData,
  type Toast,
  type KycData,
  type NotificationItem,
  type WillDraft,
} from "@/lib/pilegacy/data";

const DOC_SLOTS: DocSlot[] = ["redContract", "cccd", "birthCert", "personalCert", "deathCert"];

// ---- minimal in-memory store fallback (when sdk unavailable) ----
interface MemRecord {
  blob: Record<string, unknown>;
  updatedAt: string;
  version: number;
}
function makeMemStore() {
  const map = new Map<string, MemRecord>();
  return {
    state: {
      get: async (key: string) => map.get(key) ?? null,
      set: async (key: string, blob: Record<string, unknown>) => {
        map.set(key, { blob, updatedAt: new Date().toISOString(), version: 1 });
      },
    },
  } as unknown as SDKLiteInstance;
}

// ---- per-key debounced writer with backoff ----
class KeyWriter {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private lastWrite = 0;
  private backoff = 0;
  private pending: Record<string, unknown> | null = null;
  constructor(
    private key: string,
    private debounceMs: number,
    private getSdk: () => SDKLiteInstance | null,
    private onTrouble: (v: boolean) => void,
  ) {}

  schedule(blob: Record<string, unknown>) {
    this.pending = blob;
    if (this.timer) clearTimeout(this.timer);
    const wait = Math.max(this.debounceMs, this.backoff);
    this.timer = setTimeout(() => this.flush(), wait);
  }
  now(blob: Record<string, unknown>) {
    this.pending = blob;
    const since = Date.now() - this.lastWrite;
    if (since < 1000) {
      this.schedule(blob);
      return;
    }
    void this.flush();
  }
  private async flush() {
    if (this.pending === null) return;
    const sdk = this.getSdk();
    if (!sdk) return;
    const blob = this.pending;
    this.pending = null;
    try {
      await sdk.state.set(this.key, blob);
      this.lastWrite = Date.now();
      this.backoff = 0;
      this.onTrouble(false);
    } catch {
      // rejected: keep last good state, retry with backoff
      this.pending = blob;
      this.backoff = this.backoff ? Math.min(this.backoff * 1.8, 30000) : 3000;
      this.onTrouble(true);
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), this.backoff);
    }
  }
  flushSync() {
    if (this.pending === null) return;
    const sdk = this.getSdk();
    if (!sdk) return;
    try {
      void sdk.state.set(this.key, this.pending);
      this.pending = null;
    } catch {
      /* keep pending */
    }
  }
}

interface PilegacyContextValue {
  ready: boolean;
  storageTrouble: boolean;
  now: number;
  language: Language;
  setLanguage: (language: Language) => void;
  profile: Profile;
  will: Will | null;
  docs: DocsBlob;
  kyc: KycData;
  willDraft: WillDraft;
  saveWillDraft: (patch: Partial<WillDraft>) => void;
  clearWillDraft: () => void;
  toasts: Toast[];
  pushToast: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: string) => void;
  // actions
  markPaid: () => void;
  linkPiAccount: (account: string) => boolean;
  submitWill: (input: {
    type: WillType;
    form: WillForm;
    testator: Beneficiary;
    beneficiary: Beneficiary;
    faceVerified: boolean;
    faceSnapshot: string;
    piAmount: string;
    signatures: SignaturesData;
    docs: DocsBlob;
  }) => void;
  cancelWill: () => void;
  checkIn: () => void;
  submitKyc: (input: {
    fullName: string;
    dob: string;
    country: string;
    address: string;
    docType: KycData["docType"];
    docNumber: string;
    docExpiry: string;
    frontImage: string;
    backImage: string;
    selfieImage: string;
  }) => void;
  notifications: NotificationItem[];
  markNotificationsRead: () => void;
  // admin
  approveWill: () => void;
  rejectWill: (reason: string) => void;
  deleteWill: () => void;
  completeTransfer: () => void;
  approveKyc: () => void;
  rejectKyc: (reason: string) => void;
}

const Ctx = createContext<PilegacyContextValue | undefined>(undefined);

export function PilegacyProvider({ children }: { children: ReactNode }) {
  const { sdk: authSdk, isAuthenticated } = usePiAuth();
  const memRef = useRef<SDKLiteInstance | null>(null);
  const getSdk = (): SDKLiteInstance | null => {
    if (authSdk) return authSdk;
    if (!memRef.current) memRef.current = makeMemStore();
    return memRef.current;
  };

  const [ready, setReady] = useState(false);
  const [storageTrouble, setStorageTrouble] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [language, setLanguageState] = useState<Language>("vi");

  const [profile, setProfile] = useState<Profile>({
    paid: false,
    piAccount: "",
    linkedAt: 0,
  });
  const [will, setWill] = useState<Will | null>(null);
  const [docs, setDocs] = useState<DocsBlob>(emptyDocs());
  const [kyc, setKyc] = useState<KycData>(emptyKyc());
  const [notifications, setNotifications] = useState<NotificationItem[]>(emptyNotifications());
  const [toasts, setToasts] = useState<Toast[]>([]);
  // Bản nháp hồ sơ di chúc đang soạn dở — khôi phục lại nếu người dùng thoát app giữa chừng.
  const [willDraft, setWillDraft] = useState<WillDraft>(emptyWillDraft());

  // authoritative refs
  const profileRef = useRef(profile);
  const willRef = useRef<Will | null>(will);
  const docsRef = useRef(docs);
  const kycRef = useRef(kyc);
  const notificationsRef = useRef(notifications);
  const willDraftRef = useRef(willDraft);
  profileRef.current = profile;
  willRef.current = will;
  docsRef.current = docs;
  kycRef.current = kyc;
  notificationsRef.current = notifications;
  willDraftRef.current = willDraft;

  const profileWriter = useRef<KeyWriter | null>(null);
  const willWriter = useRef<KeyWriter | null>(null);
  const kycWriter = useRef<KeyWriter | null>(null);
  const notificationsWriter = useRef<KeyWriter | null>(null);
  const languageWriter = useRef<KeyWriter | null>(null);
  const willDraftWriter = useRef<KeyWriter | null>(null);
  // Mỗi loại giấy tờ có 1 KeyWriter riêng, ghi vào khóa riêng của nó — không còn chung 1 khóa
  // cho tất cả loại giấy tờ, nên các loại giấy tờ không còn cạnh tranh dung lượng lưu trữ với nhau.
  const docWriters = useRef<Record<DocSlot, KeyWriter> | null>(null);

  useEffect(() => {
    profileWriter.current = new KeyWriter(KEY_PROFILE, 900, getSdk, setStorageTrouble);
    willWriter.current = new KeyWriter(KEY_WILL, 1000, getSdk, setStorageTrouble);
    kycWriter.current = new KeyWriter(KEY_KYC, 900, getSdk, setStorageTrouble);
    notificationsWriter.current = new KeyWriter(KEY_NOTIFICATIONS, 900, getSdk, setStorageTrouble);
    languageWriter.current = new KeyWriter(LANGUAGE_KEY, 300, getSdk, setStorageTrouble);
    willDraftWriter.current = new KeyWriter(KEY_WILL_DRAFT, 1200, getSdk, setStorageTrouble);
    const writers = {} as Record<DocSlot, KeyWriter>;
    for (const slot of DOC_SLOTS) {
      writers[slot] = new KeyWriter(DOC_SLOT_KEYS[slot], 1200, getSdk, setStorageTrouble);
    }
    docWriters.current = writers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushToast = (message: string, tone: Toast["tone"] = "info") => {
    const id = uid();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };
  const dismissToast = (id: string) => setToasts((t) => t.filter((x) => x.id !== id));

  // ---- boot: load state ----
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      const sdk = getSdk();
      try {
        if (sdk) {
          const [p, w, oldDocs, languageRecord, kycRecord, notificationsRecord, draftRecord, ...slotRecords] =
            await Promise.all([
              sdk.state.get(KEY_PROFILE),
              sdk.state.get(KEY_WILL),
              sdk.state.get(KEY_DOCS),
              sdk.state.get(LANGUAGE_KEY),
              sdk.state.get(KEY_KYC),
              sdk.state.get(KEY_NOTIFICATIONS),
              sdk.state.get(KEY_WILL_DRAFT),
              ...DOC_SLOTS.map((slot) => sdk.state.get(DOC_SLOT_KEYS[slot])),
            ]);
          if (!cancelled) {
            if (p?.blob) setProfile(sanitizeProfile(p.blob));
            if (w?.blob) setWill(sanitizeWill(w.blob));
            if (languageRecord?.blob) setLanguageState(languageFromBlob(languageRecord.blob));
            if (draftRecord?.blob) {
              const nextDraft = sanitizeWillDraft(draftRecord.blob);
              setWillDraft(nextDraft);
              willDraftRef.current = nextDraft;
            }
            if (kycRecord?.blob) {
              const nextKyc = sanitizeKyc(kycRecord.blob);
              setKyc(nextKyc);
              kycRef.current = nextKyc;
            }
            if (notificationsRecord?.blob) {
              const nextNotifications = sanitizeNotifications(
                (notificationsRecord.blob as Record<string, unknown>).items,
              );
              setNotifications(nextNotifications);
              notificationsRef.current = nextNotifications;
            }
            const oldDocsBlob = oldDocs?.blob ? sanitizeDocs(oldDocs.blob) : null;
            const nextDocs: DocsBlob = emptyDocs();
            let anySlotFound = false;
            DOC_SLOTS.forEach((slot, i) => {
              const rec = slotRecords[i];
              if (rec?.blob) {
                anySlotFound = true;
                nextDocs[slot] = sanitizeDocSlotList(rec.blob, slot);
              } else if (oldDocsBlob) {
                // Chưa có dữ liệu ở khóa riêng mới — dùng lại dữ liệu từ khóa chung cũ (hồ sơ gửi trước đây) nếu có.
                nextDocs[slot] = oldDocsBlob[slot];
              }
            });
            setDocs(nextDocs);
            docsRef.current = nextDocs;
            // Nếu đọc từ khóa cũ, chuyển ngay sang lưu ở các khóa riêng mới để lần sau không phải đọc khóa cũ nữa.
            if (!anySlotFound && oldDocsBlob) {
              DOC_SLOTS.forEach((slot) => {
                docWriters.current?.[slot]?.now(docSlotToBlob(nextDocs[slot]));
              });
            }
          }
        }
      } catch {
        /* fresh start */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // ---- clock tick (1s) for countdown ----
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // ---- flush on hide ----
  useEffect(() => {
    const flush = () => {
      profileWriter.current?.flushSync();
      willWriter.current?.flushSync();
      kycWriter.current?.flushSync();
      notificationsWriter.current?.flushSync();
      willDraftWriter.current?.flushSync();
      DOC_SLOTS.forEach((slot) => docWriters.current?.[slot]?.flushSync());
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Lưu lại bản nháp hồ sơ đang soạn dở (gọi mỗi khi người dùng nhập liệu hoặc chuyển bước) —
  // ghi với độ trễ nhẹ (debounce ở KeyWriter) để không ghi liên tục trên từng phím gõ.
  const saveWillDraft = (patch: Partial<WillDraft>) => {
    const next: WillDraft = { ...willDraftRef.current, ...patch, savedAt: Date.now() };
    setWillDraft(next);
    willDraftRef.current = next;
    willDraftWriter.current?.schedule(willDraftToBlob(next));
  };
  // Xóa bản nháp sau khi đã gửi duyệt thành công hoặc người dùng chủ động huỷ soạn thảo.
  const clearWillDraft = () => {
    const next = emptyWillDraft();
    setWillDraft(next);
    willDraftRef.current = next;
    willDraftWriter.current?.now({});
  };

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    languageWriter.current?.now(languageToBlob(next));
  };

  const persistProfile = (p: Profile) => {
    setProfile(p);
    profileRef.current = p;
    profileWriter.current?.now(profileToBlob(p));
  };
  const persistWill = (w: Will | null) => {
    setWill(w);
    willRef.current = w;
    if (w) willWriter.current?.now(willToBlob(w));
    else willWriter.current?.now({});
  };
  const persistDocs = (d: DocsBlob) => {
    setDocs(d);
    docsRef.current = d;
    DOC_SLOTS.forEach((slot) => {
      docWriters.current?.[slot]?.now(docSlotToBlob(d[slot]));
    });
  };

  // ---- actions ----
  const markPaid = () => {
    persistProfile({ ...profileRef.current, paid: true });
  };

  const linkPiAccount = (account: string): boolean => {
    const acc = account.trim();
    if (!acc) return false;
    persistProfile({
      ...profileRef.current,
      piAccount: acc,
      linkedAt: Date.now(),
    });
    return true;
  };

  const submitWill: PilegacyContextValue["submitWill"] = (input) => {
    const ts = Date.now();
    // Mỗi loại giấy tờ được cắt gọn theo ngân sách RIÊNG của chính nó (không còn cạnh tranh
    // dung lượng với loại giấy tờ khác), nên gần như không bao giờ cần cắt bớt ở bước này nữa —
    // trừ khi một ảnh nào đó vẫn quá nặng bất thường (đã có lớp chặn ở bước nén ảnh trước đó).
    const totalBefore = countDocImages(input.docs);
    const trimmed: DocsBlob = {
      redContract: trimDocSlotToBudget(input.docs.redContract),
      cccd: trimDocSlotToBudget(input.docs.cccd),
      birthCert: trimDocSlotToBudget(input.docs.birthCert),
      personalCert: trimDocSlotToBudget(input.docs.personalCert),
      deathCert: trimDocSlotToBudget(input.docs.deathCert),
    };
    const totalAfter = countDocImages(trimmed);
    if (totalAfter < totalBefore) {
      pushToast(
        `Đã lưu ${totalAfter}/${totalBefore} ảnh tài liệu do vượt giới hạn lưu trữ. Vui lòng giảm số ảnh mỗi loại giấy tờ nếu cần lưu đủ.`,
        "warning",
      );
    }
    persistDocs(trimmed);
    const w: Will = {
      id: uid(),
      type: input.type,
      form: input.form,
      testator: { ...input.testator },
      beneficiary: { ...input.beneficiary, piAccount: input.beneficiary.piAccount },
      faceVerified: input.faceVerified,
      faceSnapshot: input.faceSnapshot,
      piAmount: cleanStr(input.piAmount, 40),
      signatures: input.signatures || emptySignatures(),
      status: "pending",
      createdAt: ts,
      submittedAt: ts,
      approvedAt: 0,
      lastCheckInAt: 0,
      transferTriggeredAt: 0,
      rejectReason: "",
      docCounts: {
        redContract: trimmed.redContract.length,
        cccd: trimmed.cccd.length,
        birthCert: trimmed.birthCert.length,
        personalCert: trimmed.personalCert.length,
        deathCert: trimmed.deathCert.length,
      },
    };
    persistWill(w);
  };

  const cancelWill = () => {
    const w = willRef.current;
    if (!w) return;
    if (w.status !== "pending") return;
    persistWill({ ...w, status: "cancelled" });
  };

  const checkIn = () => {
    const w = willRef.current;
    if (!w || w.status !== "approved") return;
    persistWill({ ...w, lastCheckInAt: Date.now(), transferTriggeredAt: 0 });
    pushToast(`Đã điểm danh. Đồng hồ ${CYCLE_DAYS}-ngày được đặt lại.`, "success");
  };

  // ---- "Deadman's switch": tự động kích hoạt quy trình chuyển giao khi hết hạn ----
  // Chạy mỗi lần đồng hồ hệ thống (now) tick (mỗi giây) — không cần máy chủ nền riêng vì
  // bất kỳ phiên nào đang mở ứng dụng (của chủ tài sản hoặc người thụ hưởng) đều sẽ phát hiện
  // và đánh dấu kích hoạt ngay khi hết 30 ngày không điểm danh.
  useEffect(() => {
    const w = willRef.current;
    if (!w || w.status !== "approved" || w.transferTriggeredAt) return;
    const cd = countdownFor(w, now);
    if (!cd.expired) return;
    const ts = now;
    persistWill({ ...w, transferTriggeredAt: ts });
    pushNotification(
      "Quy trình chuyển giao đã được kích hoạt",
      "Đã hết 30 ngày không có điểm danh xác nhận sự sống. Hồ sơ chuyển sang trạng thái sẵn sàng chuyển giao Pi cho người thụ hưởng đã chỉ định — quản trị viên sẽ xác nhận và hoàn tất bước chuyển giao cuối cùng.",
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  const approveWill = () => {
    const w = willRef.current;
    if (!w || w.status !== "pending") return;
    const ts = Date.now();
    persistWill({ ...w, status: "approved", approvedAt: ts, lastCheckInAt: ts });
  };
  const rejectWill = (reason: string) => {
    const w = willRef.current;
    if (!w || w.status !== "pending") return;
    persistWill({ ...w, status: "rejected", rejectReason: reason });
  };
  const deleteWill = () => {
    persistWill(null);
    persistDocs(emptyDocs());
  };

  // Quản trị viên xác nhận đã thực hiện xong bước chuyển giao Pi thật cho người thụ hưởng
  // (bước cuối cùng luôn cần con người xác nhận thủ công — hệ thống không tự ý chuyển Pi thật).
  const completeTransfer = () => {
    const w = willRef.current;
    if (!w || !w.transferTriggeredAt || w.transferCompletedAt) return;
    persistWill({ ...w, transferCompletedAt: Date.now() });
    pushNotification(
      "Đã hoàn tất chuyển giao",
      "Quản trị viên đã xác nhận hoàn tất chuyển giao Pi cho người thụ hưởng đã chỉ định.",
    );
  };

  const persistNotifications = (items: NotificationItem[]) => {
    setNotifications(items);
    notificationsRef.current = items;
    notificationsWriter.current?.now(notificationsToBlob(items));
  };
  const pushNotification = (title: string, message: string) => {
    const item: NotificationItem = {
      id: uid(),
      title,
      message,
      createdAt: Date.now(),
      read: false,
    };
    persistNotifications([item, ...notificationsRef.current].slice(0, NOTIFICATIONS_MAX));
  };
  const markNotificationsRead = () => {
    if (notificationsRef.current.every((n) => n.read)) return;
    persistNotifications(notificationsRef.current.map((n) => ({ ...n, read: true })));
  };

  const submitKyc: PilegacyContextValue["submitKyc"] = (input) => {
    const next: KycData = {
      ...emptyKyc(),
      ...input,
      status: "pending",
      submittedAt: Date.now(),
      rejectReason: "",
    };
    setKyc(next);
    kycRef.current = next;
    kycWriter.current?.now(kycToBlob(next));
    pushToast("Đã đóng gói và gửi hồ sơ xác minh danh tính cho quản trị viên xác nhận.", "success");
    pushNotification(
      "Đã gửi hồ sơ KYC",
      "Hồ sơ xác minh danh tính của bạn đã được gửi và đang chờ quản trị viên duyệt.",
    );
  };

  const approveKyc = () => {
    const k = kycRef.current;
    if (!k || k.status !== "pending") return;
    const next: KycData = { ...k, status: "approved", rejectReason: "" };
    setKyc(next);
    kycRef.current = next;
    kycWriter.current?.now(kycToBlob(next));
    pushNotification("Xác minh danh tính thành công", "Hồ sơ KYC của bạn đã được quản trị viên duyệt.");
  };
  const rejectKyc = (reason: string) => {
    const k = kycRef.current;
    if (!k || k.status !== "pending") return;
    const next: KycData = { ...k, status: "rejected", rejectReason: reason };
    setKyc(next);
    kycRef.current = next;
    kycWriter.current?.now(kycToBlob(next));
    pushNotification(
      "Hồ sơ KYC bị từ chối",
      reason ? `Lý do: ${reason}` : "Vui lòng kiểm tra lại thông tin và gửi lại hồ sơ.",
    );
  };

  const value: PilegacyContextValue = {
    ready,
    storageTrouble,
    now,
    language,
    setLanguage,
    profile,
    will,
    docs,
    kyc,
    willDraft,
    saveWillDraft,
    clearWillDraft,
    toasts,
    pushToast,
    dismissToast,
    markPaid,
    linkPiAccount,
    submitWill,
    cancelWill,
    checkIn,
    submitKyc,
    notifications,
    markNotificationsRead,
    approveWill,
    rejectWill,
    deleteWill,
    completeTransfer,
    approveKyc,
    rejectKyc,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function countDocImages(d: DocsBlob): number {
  return d.redContract.length + d.cccd.length + d.birthCert.length + d.personalCert.length + d.deathCert.length;
}

export function usePilegacy() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePilegacy must be used within PilegacyProvider");
  return ctx;
}

export { CYCLE_MS };
