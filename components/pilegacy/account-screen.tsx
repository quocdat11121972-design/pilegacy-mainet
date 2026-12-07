"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { UserRound, ShieldCheck, FileStack, Bell, BookOpenText, Mail, Copy, Check } from "lucide-react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { Card } from "./ui";
import { useAdGate } from "./ad-gate";
import { getTranslation, LANGUAGE_OPTIONS, GUIDE_CONTENT, TERMS_CONTENT, type Language } from "@/lib/pilegacy/i18n";
import { SUPPORT_EMAIL } from "@/lib/pilegacy/ai-fallback";
import {
  typeLabel,
  formLabel,
  statusLabel,
  kycDocTypeLabel,
  kycStatusLabel,
  KYC_IMG_CAP,
  formatDateTime,
  maskAccount,
  type KycDocType,
} from "@/lib/pilegacy/data";

export function AccountScreen() {
  const { will, notifications, markNotificationsRead, kyc, language, setLanguage } = usePilegacy();
  const { username, isAuthenticated } = usePiAuth();
  const [active, setActive] = useState<"user" | "terms" | "profile" | "notifications" | "guide" | "settings" | "contact" | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    if (typeof window !== "undefined") window.location.reload();
  };

  const selectLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file?.type.startsWith("image/")) return;
    setLogo(URL.createObjectURL(file));
  };

  const { requestAd } = useAdGate();

  const toggle = (key: Exclude<typeof active, null>) => {
    if (active === key) {
      setActive(null);
      return;
    }
    requestAd(() => setActive(key));
  };

  return (
    <main className="min-h-screen space-y-4 bg-background px-4 pb-28 pt-8">
      <header className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <img src={logo || "/icon.svg"} alt="PiLegacy Logo" className="pilegacy-account-logo" width={72} height={72} />
        <div className="min-w-0 flex-1">
          <p className="pl-greeting-turquoise text-sm font-semibold">{copy("accountHello")}, {username || copy("acctOwnerFallback")}</p>
          {kyc.status === "approved" ? (
            <span className="text-xs font-semibold" style={{ color: "#2E7D32" }}>✓ {copy("accountVerified")}</span>
          ) : kyc.status === "pending" ? (
            <span className="text-xs font-semibold" style={{ color: "#EF6C00" }}>{copy("accountPending")}</span>
          ) : kyc.status === "rejected" ? (
            <span className="text-xs font-semibold" style={{ color: "#EF6C00" }}>{copy("accountUnverified")}</span>
          ) : (
            <span className="text-xs font-semibold text-muted-foreground">{copy("accountNoProfile")}</span>
          )}
        </div>
      </header>
      <label className="inline-flex cursor-pointer rounded-lg border border-border px-3 py-2 text-xs font-semibold">{copy("changeLogo")}<input type="file" accept="image/*" className="sr-only" onChange={selectLogo} /></label>

      <section className="grid gap-2">
        <button type="button" onClick={() => toggle("settings")} className="account-row account-row-menu flex items-center gap-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
          <span>{copy("settings")}</span>
        </button>
        {active === "settings" && (
          <Card className="space-y-3 text-sm">
            <p className="pl-title-purple font-semibold">{copy("languageSection")}</p>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setLanguage(option.id)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold ${language === option.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground"}`}
                  aria-pressed={language === option.id}
                >
                  <span aria-hidden="true">{option.flag}</span>
                  {option.label}
                </button>
              ))}
            </div>
          </Card>
        )}
        <button type="button" onClick={() => toggle("user")} className="account-row account-row-menu flex items-center gap-3">
          <UserRound className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy("userInfo")}</span>
        </button>
        {active === "user" && (
          <Card className="space-y-4 text-sm">
            <div className="space-y-1">
              <p>{copy("acctPiUsername")}: {username || copy("acctNotConnected")}</p>
              <p>{copy("acctConnectionStatus")}: {isAuthenticated ? copy("acctConnected") : copy("acctNotConnected")}</p>
            </div>
            <div className="h-px bg-border" />
            <IdentityVerification language={language} />
          </Card>
        )}
        <button type="button" onClick={() => toggle("terms")} className="account-row account-row-menu flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy("termsPrivacy")}</span>
        </button>
        {active === "terms" && <TermsAndPrivacy language={language} />}
        <button type="button" onClick={() => toggle("profile")} className="account-row account-row-menu flex items-center gap-3">
          <FileStack className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy("myProfile")}</span>
        </button>
        {active === "profile" && (
          <Card className="space-y-2 text-sm">
            {will ? (
              <>
                <ProfileRow label={copy("dashFullName")} value={will.beneficiary.name} />
                <ProfileRow label={copy("dashCccd")} value={maskAccount(will.beneficiary.cccd)} />
                <ProfileRow label={copy("acctProfileGmail")} value={will.beneficiary.gmail} />
                <ProfileRow
                  label={copy("acctProfileType")}
                  value={`${typeLabel(language, will.type)} · ${formLabel(language, will.form)}`}
                />
                <ProfileRow label={copy("acctProfileSubmitted")} value={formatDateTime(will.submittedAt)} />
                <ProfileRow label={copy("dashStatus")} value={statusLabel(language, will.status)} />
              </>
            ) : (
              <p className="text-muted-foreground">{copy("noProfileSent")}</p>
            )}
          </Card>
        )}
        <button
          type="button"
          onClick={() => {
            if (active === "notifications") {
              setActive(null);
              return;
            }
            requestAd(() => {
              setActive("notifications");
              markNotificationsRead();
            });
          }}
          className="account-row account-row-menu flex items-center justify-between"
        >
          <span className="flex items-center gap-3">
            <Bell className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{copy("notifications")}</span>
          </span>
          {unreadCount > 0 && (
            <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold text-destructive-foreground">
              {unreadCount}
            </span>
          )}
        </button>
        {active === "notifications" && (
          <Card className="space-y-3 text-sm">
            {notifications.length === 0 ? (
              <p className="text-muted-foreground">{copy("noNotifications")}</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="space-y-1 rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="pl-title-purple font-semibold">{n.title}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{formatDateTime(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{n.message}</p>
                </div>
              ))
            )}
          </Card>
        )}
        <button type="button" onClick={() => toggle("guide")} className="account-row account-row-menu flex items-center gap-3">
          <BookOpenText className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy("guide")}</span>
        </button>
        {active === "guide" && <InheritanceGuide language={language} />}
        <button type="button" onClick={() => toggle("contact")} className="account-row account-row-menu flex items-center gap-3">
          <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy("contactSupport")}</span>
        </button>
        {active === "contact" && <ContactSupportSection language={language} />}
        <button type="button" onClick={() => requestAd(() => setShowLogoutConfirm(true))} className="account-row account-row-logout">{copy("logout")}</button>
      </section>

      {showLogoutConfirm && (
        <LogoutConfirmDialog language={language} onCancel={() => setShowLogoutConfirm(false)} onConfirm={confirmLogout} />
      )}
    </main>
  );
}

function compressKycImage(file: File, cap: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onerror = () => reject(new Error("read-fail"));
      img.onload = () => {
        const targetLen = cap;
        // Start from the sharpest size/quality possible, then step down only as far as needed
        // to fit the per-user storage limit — keeps CCCD text as legible as the budget allows.
        const dims = [2560, 2048, 1600, 1280, 1024, 820, 640, 480, 360, 260];
        const qualities = [0.95, 0.9, 0.82, 0.74, 0.65, 0.55, 0.45, 0.35, 0.25, 0.15];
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
          ctx.drawImage(img, 0, 0, width, height);
          for (const quality of qualities) {
            out = canvas.toDataURL("image/jpeg", quality);
            if (out.length <= targetLen) return resolve(out);
          }
        }
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const KYC_DOC_TYPES: KycDocType[] = ["cccd", "driverLicense", "passport"];

function IdentityVerification({ language }: { language: Language }) {
  const { kyc, submitKyc, pushToast } = usePilegacy();
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  const [editing, setEditing] = useState(false);
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(kyc.fullName);
  const [dob, setDob] = useState(kyc.dob);
  const [country, setCountry] = useState(kyc.country);
  const [address, setAddress] = useState(kyc.address);
  const [docType, setDocType] = useState<KycDocType>(kyc.docType);
  const [docNumber, setDocNumber] = useState(kyc.docNumber);
  const [docExpiry, setDocExpiry] = useState(kyc.docExpiry);
  const [frontImage, setFrontImage] = useState(kyc.frontImage);
  const [backImage, setBackImage] = useState(kyc.backImage);
  const [selfieImage, setSelfieImage] = useState(kyc.selfieImage);
  const [busy, setBusy] = useState<"front" | "back" | "selfie" | null>(null);

  const startEditing = () => {
    setFullName(kyc.fullName);
    setDob(kyc.dob);
    setCountry(kyc.country);
    setAddress(kyc.address);
    setDocType(kyc.docType);
    setDocNumber(kyc.docNumber);
    setDocExpiry(kyc.docExpiry);
    setFrontImage(kyc.frontImage);
    setBackImage(kyc.backImage);
    setSelfieImage(kyc.selfieImage);
    setStep(1);
    setEditing(true);
  };

  const capture = async (slot: "front" | "back" | "selfie", files: FileList | null) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(slot);
    try {
      const data = await compressKycImage(file, KYC_IMG_CAP);
      if (slot === "front") setFrontImage(data);
      else if (slot === "back") setBackImage(data);
      else setSelfieImage(data);
    } catch {
      pushToast(copy("kycCantReadImage"), "error");
    } finally {
      setBusy(null);
    }
  };

  const clearImage = (slot: "front" | "back" | "selfie") => {
    if (slot === "front") setFrontImage("");
    else if (slot === "back") setBackImage("");
    else setSelfieImage("");
  };

  const canGoStep2 = fullName.trim() && dob.trim() && country.trim() && address.trim() && docNumber.trim() && docExpiry.trim();
  const canGoStep3 = Boolean(frontImage) && Boolean(backImage) && Boolean(selfieImage);

  const handleSubmit = () => {
    submitKyc({
      fullName: fullName.trim(),
      dob,
      country: country.trim(),
      address: address.trim(),
      docType,
      docNumber: docNumber.trim(),
      docExpiry,
      frontImage,
      backImage,
      selfieImage,
    });
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="space-y-3">
        <p className="pl-title-purple font-semibold">{copy("kycTitle")}</p>
        <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
          <div>
            <p className="text-sm font-medium text-foreground">{copy("kycStatusLine")}: {kycStatusLabel(language, kyc.status)}</p>
            {kyc.status === "approved" && <p className="text-xs text-muted-foreground">{copy("kycVerifiedNote")}</p>}
            {kyc.status === "pending" && <p className="text-xs text-muted-foreground">{copy("kycPendingNote")}</p>}
            {kyc.status === "rejected" && <p className="text-xs text-destructive">{kyc.rejectReason || copy("kycRejectedFallback")}</p>}
            {kyc.status === "none" && <p className="text-xs text-muted-foreground">{copy("kycNoneNote")}</p>}
          </div>
          {kyc.status !== "pending" && kyc.status !== "approved" && (
            <button type="button" onClick={startEditing} className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
              {kyc.status === "rejected" ? copy("kycResubmit") : copy("kycStart")}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="pl-title-purple font-semibold">{copy("kycStepTitle").replace("{n}", String(step))}</p>
        <button type="button" onClick={() => setEditing(false)} className="text-xs font-semibold text-muted-foreground">{copy("close")}</button>
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <KycField label={copy("kycFullName")}>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="kyc-input" placeholder={copy("kycFullNamePh")} />
          </KycField>
          <KycField label={copy("kycDob")}>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="kyc-input" />
          </KycField>
          <KycField label={copy("kycCountry")}>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="kyc-input" placeholder={copy("kycCountryPh")} />
          </KycField>
          <KycField label={copy("kycAddress")}>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="kyc-input" placeholder={copy("kycAddressPh")} />
          </KycField>
          <KycField label={copy("kycDocType")}>
            <div className="grid grid-cols-2 gap-2">
              {KYC_DOC_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDocType(t)}
                  className={`h-10 rounded-lg border text-sm font-semibold ${docType === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground"}`}
                >
                  {kycDocTypeLabel(language, t)}
                </button>
              ))}
            </div>
          </KycField>
          <KycField label={copy("kycDocNumber")}>
            <input value={docNumber} onChange={(e) => setDocNumber(e.target.value)} className="kyc-input" placeholder={copy("kycDocNumberPh")} />
          </KycField>
          <KycField label={copy("kycDocExpiry")}>
            <input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} className="kyc-input" />
          </KycField>
          <button
            type="button"
            disabled={!canGoStep2}
            onClick={() => setStep(2)}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {copy("continueBtn")}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <KycCaptureButton
            label={copy("kycFrontCapture")}
            uploadedSuffix={copy("kycUploadedSuffix")}
            reselectLabel={copy("kycReselect")}
            deleteLabel={copy("kycDeleteBtn")}
            processingLabel={copy("kycProcessingImage")}
            image={frontImage}
            busy={busy === "front"}
            onPick={(files) => capture("front", files)}
            onClear={() => clearImage("front")}
          />
          <KycCaptureButton
            label={copy("kycBackCapture")}
            uploadedSuffix={copy("kycUploadedSuffix")}
            reselectLabel={copy("kycReselect")}
            deleteLabel={copy("kycDeleteBtn")}
            processingLabel={copy("kycProcessingImage")}
            image={backImage}
            busy={busy === "back"}
            onPick={(files) => capture("back", files)}
            onClear={() => clearImage("back")}
          />
          <KycCaptureButton
            label={copy("kycSelfieCapture")}
            uploadedSuffix={copy("kycUploadedSuffix")}
            reselectLabel={copy("kycReselect")}
            deleteLabel={copy("kycDeleteBtn")}
            processingLabel={copy("kycProcessingImage")}
            image={selfieImage}
            busy={busy === "selfie"}
            onPick={(files) => capture("selfie", files)}
            onClear={() => clearImage("selfie")}
            capture="user"
          />
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setStep(1)} className="h-11 rounded-xl border border-border text-sm font-semibold text-foreground">{copy("back")}</button>
            <button
              type="button"
              disabled={!canGoStep3}
              onClick={() => setStep(3)}
              className="h-11 rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {copy("continueBtn")}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div className="rounded-xl border border-dashed border-primary/50 bg-background p-3 text-xs leading-5 text-muted-foreground">
            <p className="pl-title-purple font-semibold">{copy("kycBeforeSubmitNote")}</p>
            <p>{copy("kycBeforeSubmitDesc")}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[frontImage, backImage, selfieImage].map((src, i) => (
              <img key={i} src={src || "/placeholder.svg?height=120&width=120"} alt="" className="aspect-square w-full rounded-lg border border-border object-cover" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setStep(2)} className="h-11 rounded-xl border border-border text-sm font-semibold text-foreground">{copy("back")}</button>
            <button type="button" onClick={handleSubmit} className="h-11 rounded-xl bg-primary text-sm font-semibold text-primary-foreground">🚀 {copy("kycSubmit")}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function KycField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-foreground">{label}</span>
      {children}
    </label>
  );
}

function KycCaptureButton({
  label,
  uploadedSuffix,
  reselectLabel,
  deleteLabel,
  processingLabel,
  image,
  busy,
  onPick,
  onClear,
  capture,
}: {
  label: string;
  uploadedSuffix: string;
  reselectLabel: string;
  deleteLabel: string;
  processingLabel: string;
  image: string;
  busy: boolean;
  onPick: (files: FileList | null) => void;
  onClear: () => void;
  capture?: "user" | "environment";
}) {
  const pickInputRef = useRef<HTMLInputElement>(null);
  const triggerPick = () => pickInputRef.current?.click();

  return (
    <div className="space-y-2 rounded-xl border border-dashed border-primary/50 bg-background p-3">
      <input
        ref={pickInputRef}
        type="file"
        accept="image/*"
        capture={capture ?? "environment"}
        className="sr-only"
        onChange={(e) => {
          onPick(e.target.files);
          e.currentTarget.value = "";
        }}
      />

      {image ? (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-lg border border-border bg-muted">
            <img src={image || "/placeholder.svg"} alt={label} className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">{label} · {uploadedSuffix}</span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={triggerPick}
                disabled={busy}
                className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground disabled:opacity-50"
              >
                {reselectLabel}
              </button>
              <button
                type="button"
                onClick={onClear}
                disabled={busy}
                className="rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive disabled:opacity-50"
              >
                {deleteLabel}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={triggerPick}
          disabled={busy}
          className="flex w-full items-center gap-3 disabled:opacity-60"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-xl">
            📷
          </span>
          <span className="flex-1 text-left text-sm font-semibold text-foreground">
            {busy ? processingLabel : label}
          </span>
        </button>
      )}
    </div>
  );
}

// Lucide has no brand marks for these platforms, so lightweight inline SVGs
// are used here instead of inventing a separate icon-library dependency.
function FacebookIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={props.className}>
      <path d="M13.5 21v-7.6h2.55l.38-2.96h-2.93V8.53c0-.86.24-1.44 1.47-1.44h1.57V4.46A21 21 0 0 0 14.6 4.3c-2.1 0-3.55 1.28-3.55 3.64v2.5H8.5v2.96h2.55V21h2.45Z" />
    </svg>
  );
}
function TikTokIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={props.className}>
      <path d="M16.5 3h-2.6v12.3a2.6 2.6 0 1 1-2.1-2.55v-2.65a5.25 5.25 0 1 0 4.7 5.22V9.1a7.1 7.1 0 0 0 4.1 1.3V7.8a4.5 4.5 0 0 1-4.1-4.5V3Z" />
    </svg>
  );
}
function XIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={props.className}>
      <path d="M4 3h3.6l4 5.5L16.2 3H19l-6 7.5L19.5 21H16l-4.4-6-5 6H4l6.4-7.8L4 3Zm2.4 1.6 9.9 14.8h1.2L7.6 4.6H6.4Z" />
    </svg>
  );
}
function YouTubeIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={props.className}>
      <path d="M21.6 7.6a2.8 2.8 0 0 0-1.97-1.98C17.9 5.2 12 5.2 12 5.2s-5.9 0-7.63.42A2.8 2.8 0 0 0 2.4 7.6 29 29 0 0 0 2 12a29 29 0 0 0 .4 4.4 2.8 2.8 0 0 0 1.97 1.98C6.1 18.8 12 18.8 12 18.8s5.9 0 7.63-.42a2.8 2.8 0 0 0 1.97-1.98A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.4ZM10 15.2V8.8l5.3 3.2-5.3 3.2Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { id: "facebook", href: "https://facebook.com/pilegacy", label: "Facebook", Icon: FacebookIcon, className: "bg-[#1877F2] text-white" },
  { id: "tiktok", href: "https://tiktok.com/@pilegacy", label: "TikTok", Icon: TikTokIcon, className: "bg-black text-white" },
  { id: "x", href: "https://x.com/pilegacy", label: "X", Icon: XIcon, className: "bg-black text-white" },
  { id: "youtube", href: "https://youtube.com/@pilegacy", label: "YouTube", Icon: YouTubeIcon, className: "bg-[#FF0000] text-white" },
] as const;

function SocialLinksRow({ language }: { language: Language }) {
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-foreground">{copy("contactSocialTitle")}</span>
      <p className="text-[11px] leading-4 text-muted-foreground">{copy("contactSocialDesc")}</p>
      <div className="grid grid-cols-4 gap-2.5 pt-1">
        {SOCIAL_LINKS.map(({ id, href, label, Icon, className }) => (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex flex-col items-center gap-1.5"
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-full ${className}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-[11px] font-medium text-foreground">{label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function ContactSupportSection({ language }: { language: Language }) {
  const { pushToast } = usePilegacy();
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  const subjects: { id: "transfer" | "appeal" | "other"; label: string }[] = [
    { id: "transfer", label: copy("contactSubjectTransfer") },
    { id: "appeal", label: copy("contactSubjectAppeal") },
    { id: "other", label: copy("contactSubjectOther") },
  ];
  const [subject, setSubject] = useState<"transfer" | "appeal" | "other">("transfer");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      pushToast(copy("contactEmailCopied"), "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const sendEmail = () => {
    if (!message.trim()) {
      pushToast(copy("contactMessageRequired"), "error");
      return;
    }
    const subjectLabel = subjects.find((s) => s.id === subject)?.label ?? "";
    const mailSubject = `[Pilegacy Support] ${subjectLabel}`;
    const body = message.trim();
    const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
    if (typeof window !== "undefined") window.location.href = href;
  };

  return (
    <Card className="space-y-4 text-sm">
      <div className="space-y-1">
        <p className="pl-title-purple font-semibold">{copy("contactSupport")}</p>
        <p className="text-xs leading-5 text-muted-foreground">{copy("contactSupportDesc")}</p>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-foreground">{copy("contactSupportEmailLabel")}</span>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3">
          <span className="truncate text-sm font-medium text-foreground">{SUPPORT_EMAIL}</span>
          <button
            type="button"
            onClick={copyEmail}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground"
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copy("contactCopyEmail")}
          </button>
        </div>
      </div>

      <div className="h-px bg-border" />

      <div className="space-y-3">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-foreground">{copy("contactSubjectLabel")}</span>
          <div className="grid grid-cols-3 gap-2">
            {subjects.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubject(s.id)}
                className={`h-10 rounded-lg border px-1 text-xs font-semibold ${subject === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <KycField label={copy("contactMessageLabel")}>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={copy("contactMessagePh")}
            rows={4}
            className="kyc-input min-h-24 resize-none py-2"
          />
        </KycField>
        <button
          type="button"
          onClick={sendEmail}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {copy("contactSendEmailBtn")}
        </button>
        <p className="text-center text-[11px] leading-4 text-muted-foreground">{copy("contactOpenMailNote")}</p>
      </div>

      <div className="h-px bg-border" />

      <SocialLinksRow language={language} />
    </Card>
  );
}

function LogoutConfirmDialog({
  language,
  onCancel,
  onConfirm,
}: {
  language: Language;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-center shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="logout-confirm-title" className="pl-title-purple text-base font-bold">
          {copy("logoutConfirmTitle")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {copy("logoutConfirmMsg")}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-xl border border-border text-sm font-semibold text-foreground"
          >
            {copy("cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-11 rounded-xl bg-destructive text-sm font-semibold text-destructive-foreground"
          >
            {copy("logout")}
          </button>
        </div>
      </div>
    </div>
  );
}

function GuideStep({ step, text }: { step: number; text: string }) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
        {step}
      </span>
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}

function InheritanceGuide({ language }: { language: Language }) {
  const g = GUIDE_CONTENT[language];
  return (
    <Card className="space-y-5 text-sm leading-6">
      <div className="space-y-2">
        <h2 className="pl-title-purple text-base font-bold">{g.title}</h2>
        <p className="pl-brand-gold text-xs font-bold">PiLegacy</p>
      </div>

      <div className="space-y-2.5 rounded-xl border border-primary/30 bg-primary-soft/40 p-4">
        <h3 className="text-sm font-bold text-foreground">{g.quickGuideTitle}</h3>
        <div className="space-y-2">
          {g.quickGuideSteps.map((text, i) => (
            <GuideStep key={i} step={i + 1} text={text} />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="pl-title-purple text-sm font-bold">{g.part1Title}</h3>

        <div className="space-y-2.5">
          <p className="font-semibold text-foreground">{g.contract1Title}</p>
          <div className="space-y-2 border-l-2 border-border pl-3">
            {g.contract1Steps.map((text, i) => (
              <GuideStep key={i} step={i + 1} text={text} />
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="font-semibold text-foreground">{g.noContract1Title}</p>
          <div className="space-y-2 border-l-2 border-border pl-3">
            {g.noContract1Steps.map((text, i) => (
              <GuideStep key={i} step={i + 1} text={text} />
            ))}
            <div className="space-y-1.5 pt-1">
              <p className="text-foreground">{g.noContract1RelTitle}</p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {g.noContract1RelList.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            {g.noContract1Steps2.map((text, i) => (
              <GuideStep key={i} step={g.noContract1Steps.length + 1 + i} text={text} />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <h3 className="pl-title-purple text-sm font-bold">{g.part2Title}</h3>

        <div className="space-y-2.5">
          <p className="font-semibold text-foreground">{g.gift1Title}</p>
          <div className="space-y-2 border-l-2 border-border pl-3">
            {g.gift1Steps.map((text, i) => (
              <GuideStep key={i} step={i + 1} text={text} />
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="font-semibold text-foreground">{g.gift2Title}</p>
          <div className="space-y-2 border-l-2 border-border pl-3">
            <GuideStep step={1} text={g.gift2Step1} />
            <div className="ml-7 space-y-1.5">
              <p className="text-sm font-medium text-foreground">{g.gift2RelTitle}</p>
              <ul className="ml-4 list-disc space-y-1 text-sm leading-6 text-muted-foreground">
                {g.gift2RelList.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            {g.gift2Steps2.map((text, i) => (
              <GuideStep key={i} step={2 + i} text={text} />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <h3 className="text-sm font-bold text-destructive">{g.noticeTitle}</h3>
        <div className="space-y-2.5 text-sm leading-6 text-foreground">
          <div>
            <p className="font-semibold">{g.lockTitle}</p>
            <p className="text-muted-foreground">{g.lockDesc}</p>
          </div>
          <div>
            <p className="font-semibold">{g.feeTitle}</p>
            <ul className="ml-4 list-disc space-y-1 text-muted-foreground">
              {g.feeList.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
  <ul className="ml-4 list-disc space-y-1">
  {g.legalNotesExtra.map((item, i) => (
  <li key={i} className="font-bold text-[#0066CC]">{item}</li>
  ))}
  </ul>
          <div>
            <p className="font-semibold">{g.disclaimerTitle}</p>
            <p className="text-muted-foreground">{g.disclaimerDesc}</p>
          </div>
          <div>
            <p className="font-semibold">{g.multilangTitle}</p>
            <p className="text-muted-foreground">{g.multilangDesc}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function TermsAndPrivacy({ language }: { language: Language }) {
  const t = TERMS_CONTENT[language];
  return (
    <Card className="space-y-5 text-sm leading-6">
      <div className="space-y-2">
        <h2 className="pl-title-purple text-base font-bold">{t.title}</h2>
        <p className="pl-brand-gold text-xs font-bold">PiLegacy</p>
      </div>

      <div className="space-y-3">
        <h3 className="pl-title-purple text-sm font-bold">{t.part1Title}</h3>
        {t.sections.map((section, i) => (
          <div key={i} className="space-y-1.5">
            <p className="font-semibold text-foreground">{section.title}</p>
            {section.paragraphs.map((p, j) => (
              <p key={j} className="text-muted-foreground">{p}</p>
            ))}
            {section.list && (
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {section.list.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <h3 className="pl-title-purple text-sm font-bold">{t.part2Title}</h3>
        {t.privacySections.map((section, i) => (
          <div key={i} className="space-y-1.5">
            <p className="font-semibold text-foreground">{section.title}</p>
            {section.paragraphs.map((p, j) => (
              <p key={j} className="text-muted-foreground">{p}</p>
            ))}
            {section.list && (
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {section.list.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[60%] truncate text-right font-medium text-foreground">
        {value || "—"}
      </span>
    </div>
  );
}

export default AccountScreen;
