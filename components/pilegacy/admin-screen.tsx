"use client";

import { Component, useRef, useState, type ReactNode } from "react";
import { usePilegacy } from "@/contexts/pilegacy-context";
import {
  formatDateTime,
  maskAccount,
  docLabel,
  formLabel,
  statusLabel,
  typeLabel,
  kycDocTypeLabel,
  kycStatusLabel,
  type DocSlot,
} from "@/lib/pilegacy/data";
import { translations, type Language } from "@/lib/pilegacy/i18n";
import { Button, Card, EmptyState, Pill, TextArea, cx } from "./ui";
import { ConfirmDialog } from "./feedback";
import {
  IconInbox,
  IconCheckCircle,
  IconClose,
  IconUser,
  IconImage,
  IconTrash,
  IconShield,
  IconBack,
  IconAlert,
  IconWallet,
} from "./icons";

// Catches any unexpected rendering error inside the admin screen so a bad
// record (malformed profile, missing field, etc.) shows a recoverable
// message instead of crashing the whole app with a blank screen.
class AdminScreenErrorBoundary extends Component<
  { onBack?: () => void; language: Language; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { onBack?: () => void; language: Language; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[v0] AdminScreen crashed and was caught by the error boundary:", error);
  }

  render() {
    if (this.state.hasError) {
      const isVi = this.props.language !== "en";
      return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center pl-safe-top">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <IconAlert width={28} height={28} />
          </div>
          <div>
            <p className="text-base font-semibold text-foreground">
              {isVi ? "Không thể tải trang quản trị" : "Couldn't load the admin screen"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isVi
                ? "Đã xảy ra sự cố khi hiển thị dữ liệu. Vui lòng thử tải lại."
                : "Something went wrong while displaying this data. Please try reloading."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => this.setState({ hasError: false })}>
              {isVi ? "Thử lại" : "Try again"}
            </Button>
            {this.props.onBack && (
              <Button onClick={this.props.onBack}>{isVi ? "Quay lại" : "Go back"}</Button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AdminScreen({ onBack }: { onBack?: () => void }) {
  const { language } = usePilegacy();
  return (
    <AdminScreenErrorBoundary onBack={onBack} language={language}>
      <AdminScreenContent onBack={onBack} />
    </AdminScreenErrorBoundary>
  );
}

function AdminScreenContent({ onBack }: { onBack?: () => void }) {
  const {
    will,
    docs,
    approveWill,
    rejectWill,
    deleteWill,
    completeTransfer,
    pushToast,
    kyc,
    approveKyc,
    rejectKyc,
    language,
  } = usePilegacy();
  const t = translations[language] ?? translations.vi;
  const [tab, setTab] = useState<"pending" | "approved" | "transfers" | "kyc">("pending");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [kycRejecting, setKycRejecting] = useState(false);
  const [kycReason, setKycReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmTransfer, setConfirmTransfer] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewScale, setPreviewScale] = useState(1);
  const [previewRotation, setPreviewRotation] = useState(0);
  const [previewOffset, setPreviewOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchRef = useRef<{ distance: number; scale: number } | null>(null);

  const pendingCount = will && will.status === "pending" ? 1 : 0;
  const approvedCount = will && will.status === "approved" && !will.transferTriggeredAt ? 1 : 0;
  const transferCount =
    will && will.status === "approved" && will.transferTriggeredAt && !will.transferCompletedAt ? 1 : 0;
  const kycPendingCount = kyc.status === "pending" ? 1 : 0;
  const visibleWill =
    will &&
    (tab === "pending"
      ? will.status === "pending"
      : tab === "approved"
        ? will.status === "approved" && !will.transferTriggeredAt
        : tab === "transfers"
          ? will.status === "approved" && !!will.transferTriggeredAt
          : false)
      ? will
      : null;

  return (
    <div className="pb-28">
      <section className="pl-hero-grad px-5 pb-8 pt-10 text-white pl-safe-top">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/25"
            aria-label={t.adminBackLabel}
          >
            <IconBack width={18} height={18} />
            {t.adminBack}
          </button>
        )}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
          <IconShield width={14} height={14} />
          {t.adminBadge}
        </div>
        <h1 className="pl-title-purple text-2xl font-bold">{t.adminHeading}</h1>
        <p className="mt-1 text-sm text-white/80">
          {t.adminSubheading}
        </p>
      </section>

      <div className="mx-auto -mt-4 max-w-md px-4">
        <div className="mb-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-muted p-1">
          <button
            type="button"
            onClick={() => setTab("pending")}
            className={cx(
              "pl-press flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition",
              tab === "pending"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <IconInbox width={15} height={15} />
            {t.adminTabProfiles}
            {pendingCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-warning-soft px-1 text-[11px] font-bold text-accent-foreground">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("approved")}
            className={cx(
              "pl-press flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition",
              tab === "approved"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <IconCheckCircle width={15} height={15} />
            {t.adminTabApproved}
            {approvedCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-success-soft px-1 text-[11px] font-bold text-success">
                {approvedCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("transfers")}
            className={cx(
              "pl-press flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition",
              tab === "transfers"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <IconWallet width={15} height={15} />
            {t.adminTabTransfers}
            {transferCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive/15 px-1 text-[11px] font-bold text-destructive">
                {transferCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("kyc")}
            className={cx(
              "pl-press flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition",
              tab === "kyc"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <IconShield width={15} height={15} />
            {t.adminTabKyc}
            {kycPendingCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-warning-soft px-1 text-[11px] font-bold text-accent-foreground">
                {kycPendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-md space-y-4 px-4">
        {tab === "kyc" ? (
          kyc.status === "none" ? (
            <Card>
              <EmptyState
                icon={<IconShield width={28} height={28} />}
                title={t.adminKycNoneTitle}
                desc={t.adminKycNoneDesc}
              />
            </Card>
          ) : (
            <Card className="pl-fade-up">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <IconUser width={24} height={24} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{kyc.fullName || t.adminUserFallback}</p>
                    <p className="text-xs text-muted-foreground">{kycDocTypeLabel(language, kyc.docType)} · {kyc.docNumber}</p>
                  </div>
                </div>
                <Pill tone={kyc.status === "approved" ? "success" : kyc.status === "rejected" ? "error" : "warning"}>
                  {kycStatusLabel(language, kyc.status)}
                </Pill>
              </div>

              <div className="mt-3 space-y-1.5 rounded-xl bg-muted p-3 text-xs">
                <KV label={t.adminDob} value={kyc.dob} />
                <KV label={t.adminCountry} value={kyc.country} />
                <KV label={t.adminAddress} value={kyc.address} />
                <KV label={t.adminDocType} value={kycDocTypeLabel(language, kyc.docType)} />
                <KV label={t.adminDocNumber} value={kyc.docNumber} />
                <KV label={t.adminDocExpiry} value={kyc.docExpiry} />
                <KV label={t.adminSentAt} value={formatDateTime(kyc.submittedAt)} />
                {kyc.status === "rejected" && kyc.rejectReason && (
                  <KV label={t.adminRejectReason} value={kyc.rejectReason} />
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: language === "vi" ? "Mặt trước CCCD" : "ID card front", src: kyc.frontImage },
                  { label: language === "vi" ? "Mặt sau CCCD" : "ID card back", src: kyc.backImage },
                  { label: t.adminSelfie, src: kyc.selfieImage },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => item.src && setPreview(item.src)}
                    className={`space-y-1 text-left ${item.src ? "cursor-zoom-in" : ""}`}
                    aria-label={`${t.adminOpenEnlarged} ${item.label}`}
                  >
                    <span className="block text-xs font-semibold text-foreground">{item.label}</span>
                    <img
                      src={item.src || BROKEN_IMG}
  alt={item.label}
  className="aspect-[4/3] w-full rounded-lg border border-border bg-white object-contain"
  referrerPolicy="no-referrer"
                      onError={(event) => {
                        if (event.currentTarget.src !== BROKEN_IMG) event.currentTarget.src = BROKEN_IMG;
                      }}
                    />
                  </button>
                ))}
              </div>

              {kyc.status === "pending" && !kycRejecting && (
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" className="flex-1 text-destructive" onClick={() => setKycRejecting(true)}>
                    <IconClose width={16} height={16} />
                    {t.adminReject}
                  </Button>
                  <Button
                    variant="success"
                    className="flex-1"
                    onClick={() => {
                      approveKyc();
                      pushToast(t.adminKycApprovedToast, "success");
                    }}
                  >
                    <IconCheckCircle width={16} height={16} />
                    {t.adminApprove}
                  </Button>
                </div>
              )}

              {kycRejecting && (
                <div className="mt-4 space-y-2">
                  <TextArea
                    rows={3}
                    value={kycReason}
                    onChange={(e) => setKycReason(e.target.value)}
                    placeholder={t.adminRejectReasonPh}
                    maxLength={200}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setKycRejecting(false);
                        setKycReason("");
                      }}
                    >
                      {t.back}
                    </Button>
                    <Button
                      variant="danger"
                      className="flex-1"
                      onClick={() => {
                        rejectKyc(kycReason.trim());
                        setKycRejecting(false);
                        setKycReason("");
                        pushToast(t.adminKycRejectedToast, "info");
                      }}
                    >
                      {t.adminConfirmReject}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )
        ) : !visibleWill ? (
          <Card>
            <EmptyState
              icon={
                tab === "pending" ? (
                  <IconInbox width={28} height={28} />
                ) : tab === "transfers" ? (
                  <IconWallet width={28} height={28} />
                ) : (
                  <IconCheckCircle width={28} height={28} />
                )
              }
              title={
                tab === "pending"
                  ? t.adminEmptyPendingTitle
                  : tab === "transfers"
                    ? t.adminEmptyTransfersTitle
                    : t.adminEmptyApprovedTitle
              }
              desc={
                tab === "pending"
                  ? t.adminEmptyPendingDesc
                  : tab === "transfers"
                    ? t.adminEmptyTransfersDesc
                    : t.adminEmptyApprovedDesc
              }
            />
          </Card>
        ) : (
          <Card className="pl-fade-up">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <IconUser width={24} height={24} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {visibleWill.beneficiary?.name || t.adminBeneficiaryFallback}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {typeLabel(language, visibleWill.type)} · {formLabel(language, visibleWill.form)}
                  </p>
                </div>
              </div>
              <StatusPill status={visibleWill.status} language={language} />
            </div>

            <div className="mt-3 space-y-1.5 rounded-xl bg-muted p-3 text-xs">
              {visibleWill.type === "gift" && (
                <>
                  <KV label={t.adminDonorName} value={visibleWill.testator?.name} />
                  <KV label={t.adminDonorPhone} value={visibleWill.testator?.phone} />
                  <KV label={t.adminDonorPi} value={visibleWill.testator?.piAccount} />
                  <KV label={t.adminDonorWallet} value={visibleWill.testator?.piWallet} />
                  <KV label={t.adminDonorGmail} value={visibleWill.testator?.gmail} />
                </>
              )}
              {(visibleWill.type === "inheritance" || visibleWill.type === "gift") && (
                <>
                  <KV label={t.adminResidence} value={visibleWill.beneficiary?.address} />
                  <KV label={t.adminRecipientPi} value={visibleWill.beneficiary?.piAccount} />
                  <KV label={t.adminRecipientWallet} value={visibleWill.beneficiary?.piWallet} />
                  <KV label={t.adminIdCardLabel} value={maskAccount(visibleWill.beneficiary?.cccd)} />
                </>
              )}
              {visibleWill.piAmount && (
                <KV
                  label={visibleWill.type === "gift" ? t.adminPiGiftAmount : t.adminPiInheritAmount}
                  value={visibleWill.piAmount}
                />
              )}
              {visibleWill.type === "inheritance" && visibleWill.form === "no_contract" && (
                <KV label={t.adminIdCardLabel} value={maskAccount(visibleWill.beneficiary?.cccd)} />
              )}
              <KV
                label={t.adminFaceVerify}
                value={visibleWill.faceVerified ? t.adminFaceVerified : t.adminFaceNotVerified}
              />
              <KV label={t.adminContactEmail} value={visibleWill.beneficiary?.gmail} />
              <KV label={t.dashSubmittedAt} value={formatDateTime(visibleWill.submittedAt)} />
              {visibleWill.status === "approved" && (
                <KV label={t.adminApprovedAt} value={formatDateTime(visibleWill.approvedAt)} />
              )}
            </div>

            {visibleWill.form === "no_contract" &&
              Array.isArray(visibleWill.beneficiary?.kin) &&
              visibleWill.beneficiary.kin.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
                    {(t.adminKinCount || "{n}").replace("{n}", String(visibleWill.beneficiary.kin.length))}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {visibleWill.beneficiary.kin.map((k) => (
                      <Pill key={k?.id ?? Math.random()} tone="neutral">
                        {k?.name || "—"}
                        {k?.relation ? ` · ${k.relation}` : ""}
                      </Pill>
                    ))}
                  </div>
                </div>
              )}

            {/* Full list of attached documents - always shows every required section, including ones with no photo yet */}
            <FullAttachmentsGallery
              will={visibleWill}
              docs={docs}
              language={language}
              onPreview={(src) => {
                setPreview(src);
                setPreviewScale(1);
                setPreviewRotation(0);
                setPreviewOffset({ x: 0, y: 0 });
              }}
            />

            {tab === "approved" && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2.5 text-xs font-medium text-success">
                <IconCheckCircle width={16} height={16} />
                {t.adminApprovedNotice}
              </div>
            )}

            {tab === "transfers" && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 rounded-xl bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive">
                  <IconAlert width={16} height={16} />
                  {(t.adminExpiredNotice || "{t}").replace(
                    "{t}",
                    formatDateTime(visibleWill.transferTriggeredAt) || "—",
                  )}
                </div>

                <div className="space-y-1.5 rounded-xl bg-muted p-3 text-xs">
                  <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                    <IconWallet width={14} height={14} />
                    {t.adminTransferInfoTitle}
                  </p>
                  <KV
                    label={t.adminTransferBeneficiary}
                    value={visibleWill.beneficiary?.name}
                  />
                  <KV
                    label={t.adminRecipientPi}
                    value={visibleWill.beneficiary?.piAccount}
                  />
                  <KV
                    label={t.adminRecipientWallet}
                    value={visibleWill.beneficiary?.piWallet}
                  />
                  <KV
                    label={visibleWill.type === "gift" ? t.adminTransferPiGift : t.adminTransferPiInherit}
                    value={visibleWill.piAmount}
                  />
                </div>

                {visibleWill.transferCompletedAt ? (
                  <div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2.5 text-xs font-medium text-success">
                    <IconCheckCircle width={16} height={16} />
                    {(t.adminTransferCompletedNotice || "{t}").replace(
                      "{t}",
                      formatDateTime(visibleWill.transferCompletedAt) || "—",
                    )}
                  </div>
                ) : (
                  <Button variant="danger" className="w-full" onClick={() => setConfirmTransfer(true)}>
                    <IconCheckCircle width={16} height={16} />
                    {t.adminApproveAndTransfer}
                  </Button>
                )}
              </div>
            )}

            {/* Actions */}
            {tab === "pending" && visibleWill.status === "pending" && !rejecting && (
              <div className="mt-4 flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 text-destructive"
                  onClick={() => setRejecting(true)}
                >
                  <IconClose width={16} height={16} />
                  {t.adminReject}
                </Button>
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={() => {
                    approveWill();
                    pushToast(t.adminApprovedToast, "success");
                  }}
                >
                  <IconCheckCircle width={16} height={16} />
                  {t.adminApprove}
                </Button>
              </div>
            )}

            {rejecting && (
              <div className="mt-4 space-y-2">
                <TextArea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t.adminRejectReasonPh}
                  maxLength={200}
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setRejecting(false);
                      setReason("");
                    }}
                  >
                    {t.adminGoBack}
                  </Button>
                  <Button
                    variant="danger"
                    className="flex-1"
                    onClick={() => {
                      rejectWill(reason.trim());
                      setRejecting(false);
                      setReason("");
                      pushToast(t.adminRejectedToast, "info");
                    }}
                  >
                    {t.adminConfirmReject}
                  </Button>
                </div>
              </div>
            )}

            <button
              onClick={() => setConfirmDelete(true)}
              className="pl-press mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-muted-foreground"
            >
              <IconTrash width={14} height={14} />
              {t.adminDeleteProfileBtn}
            </button>
          </Card>
        )}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-neutral-200 p-4"
          role="dialog"
          aria-modal="true"
          style={{ touchAction: "none" }}
          onClick={() => setPreview(null)}
          onTouchStart={(event) => {
            if (event.touches.length === 2) {
              event.preventDefault();
              const [first, second] = Array.from(event.touches);
              pinchRef.current = {
                distance: Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
                scale: previewScale,
              };
            }
          }}
          onTouchMove={(event) => {
            if (event.touches.length !== 2 || !pinchRef.current) return;
            event.preventDefault();
            const [first, second] = Array.from(event.touches);
            const distance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
            setPreviewScale(Math.min(4, Math.max(1, pinchRef.current.scale * (distance / pinchRef.current.distance))));
          }}
          onTouchEnd={(event) => {
            if (event.touches.length < 2) pinchRef.current = null;
          }}
          onWheel={(event) => {
            event.preventDefault();
            const delta = event.deltaY > 0 ? -0.25 : 0.25;
            setPreviewScale((value) => Math.min(4, Math.max(1, Math.round((value + delta) * 100) / 100)));
          }}
        >
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <button type="button" className="rounded-full bg-white shadow px-4 py-2 text-lg font-bold text-foreground" onClick={(event) => { event.stopPropagation(); setPreviewScale((value) => Math.max(1, value - 0.5)); }} aria-label={t.adminZoomOut}>−</button>
            <span className="min-w-16 rounded-full bg-white shadow px-3 py-2 text-center text-sm font-medium text-foreground">{Math.round(previewScale * 100)}%</span>
            <button type="button" className="rounded-full bg-white shadow px-4 py-2 text-lg font-bold text-foreground" onClick={(event) => { event.stopPropagation(); setPreviewScale((value) => Math.min(4, value + 0.5)); }} aria-label={t.adminZoomIn}>+</button>
            <button type="button" className="rounded-full bg-white shadow px-3 py-2 text-sm font-semibold text-foreground" onClick={(event) => { event.stopPropagation(); setPreviewRotation((value) => value + 90); }} aria-label={t.adminRotateAria}>{t.adminRotate}</button>
            <button
              type="button"
              className="rounded-full bg-white shadow px-3 py-2 text-sm font-semibold text-foreground"
              onClick={(event) => { event.stopPropagation(); setPreviewScale(1); setPreviewRotation(0); setPreviewOffset({ x: 0, y: 0 }); }}
              aria-label={t.adminResetImageAria}
            >
              {t.adminReset}
            </button>
            <a
              href={preview}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white shadow px-3 py-2 text-sm font-semibold text-foreground"
              onClick={(event) => event.stopPropagation()}
              aria-label={t.adminViewOriginalAria}
            >
              {t.adminViewOriginal}
            </a>
          </div>
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white shadow px-3 py-2 text-sm font-semibold text-foreground"
            onClick={() => { setPreview(null); setPreviewScale(1); setPreviewRotation(0); setPreviewOffset({ x: 0, y: 0 }); }}
          >{t.close}</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt={t.adminEnlargedImageAlt}
            referrerPolicy="no-referrer"
            className="touch-none bg-white shadow-lg transition-transform duration-200"
            style={{
              // When rotated a quarter turn, the image's own box is still portrait/landscape
              // as authored, but it now *visually* occupies the other orientation on screen.
              // Swap which viewport dimension constrains it so a 90°/270°-rotated photo never
              // gets clipped at the top/bottom or sides.
              ...(previewRotation % 180 !== 0
                ? { maxWidth: "85vh", maxHeight: "95vw" }
                : { maxWidth: "95vw", maxHeight: "85vh" }),
              width: "auto",
              height: "auto",
              objectFit: "contain",
              transform: `translate(${previewOffset.x}px, ${previewOffset.y}px) scale(${previewScale}) rotate(${previewRotation}deg)`,
              transformOrigin: "center center",
              cursor: previewScale > 1 ? "grab" : "default",
              imageRendering: "auto",
            }}
            onPointerDown={(event) => {
              if (previewScale <= 1) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              dragRef.current = { x: event.clientX, y: event.clientY, ox: previewOffset.x, oy: previewOffset.y };
            }}
            onPointerMove={(event) => {
              if (!dragRef.current) return;
              setPreviewOffset({ x: dragRef.current.ox + event.clientX - dragRef.current.x, y: dragRef.current.oy + event.clientY - dragRef.current.y });
            }}
            onPointerUp={() => { dragRef.current = null; }}
            onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = brokenImgSvg(t.adminCantLoadImage);
            }}
          />
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={t.adminDeleteConfirmTitle}
        message={t.adminDeleteConfirmMsg}
        confirmLabel={t.adminDeleteConfirmBtn}
        tone="danger"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteWill();
          setConfirmDelete(false);
          pushToast(t.adminDeletedToast, "info");
        }}
      />

      <ConfirmDialog
        open={confirmTransfer}
        title={t.adminTransferConfirmTitle}
        message={t.adminTransferConfirmMsg}
        confirmLabel={t.adminTransferConfirmBtn}
        tone="danger"
        onCancel={() => setConfirmTransfer(false)}
        onConfirm={() => {
          completeTransfer();
          setConfirmTransfer(false);
          pushToast(t.adminTransferApprovedToast, "success");
        }}
      />
    </div>
  );
}

const ALL_DOC_SLOTS: DocSlot[] = ["redContract", "cccd", "birthCert", "personalCert", "deathCert"];

function brokenImgSvg(label: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><rect width='240' height='240' fill='#e5e7eb'/><text x='120' y='120' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif' font-size='14' fill='#6b7280'>${label}</text></svg>`,
  )}`;
}

type GallerySection = {
  key: string;
  label: string;
  images: string[];
  emptyNote?: string;
};

/**
 * One attachment thumbnail: shows a spinner while the browser is still decoding the
 * image, swaps to the broken-image fallback (with its label baked in) if it fails to
 * load, and otherwise renders the photo at full native sharpness (no filters/forced
 * upscaling) once ready.
 */
function GalleryThumb({
  src,
  brokenImg,
  alt,
  isSignature,
  loadingLabel,
  onOpen,
  openAriaLabel,
}: {
  src: string;
  brokenImg: string;
  alt: string;
  isSignature: boolean;
  loadingLabel: string;
  onOpen: () => void;
  openAriaLabel: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const effectiveSrc = src || brokenImg;

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-white">
      <button
        type="button"
        className="h-full w-full cursor-zoom-in"
        onClick={onOpen}
        aria-label={openAriaLabel}
      >
        {!loaded && !failed && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary"
              aria-hidden="true"
            />
            <span className="sr-only">{loadingLabel}</span>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={effectiveSrc}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={cx(
            "h-full w-full bg-white transition-opacity duration-200",
            "object-contain",
            loaded || failed ? "opacity-100" : "opacity-0",
          )}
          style={{ imageRendering: "auto" }}
          onLoad={() => setLoaded(true)}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = brokenImg;
            setFailed(true);
            setLoaded(true);
          }}
        />
      </button>
    </div>
  );
}

/**
 * Shows EVERY attached-document section in one list, walking the full image array
 * per section (no slice/limit) and always rendering every required section — even
 * one with no photo yet — so the admin can see which section is missing instead of
 * it disappearing from the UI.
 */
function FullAttachmentsGallery({
  will,
  docs,
  language,
  onPreview,
}: {
  will: import("@/lib/pilegacy/data").Will;
  docs: { redContract: string[]; cccd: string[]; birthCert: string[]; personalCert: string[]; deathCert: string[] };
  language: Language;
  onPreview: (src: string) => void;
}) {
  const t = translations[language];
  const brokenImg = brokenImgSvg(t.adminCantLoadImage);
  // If the number of photos recorded at submission time (docCounts) differs from what's
  // currently in memory (docs), the photo was lost right when it was saved (not a display
  // bug) — surface this clearly so it's easy to diagnose.
  const mismatchNote = (slot: DocSlot, current: string[]): string | undefined => {
    const saved = will.docCounts?.[slot] ?? 0;
    if (saved > current.length) {
      return (t.adminPhotoLostNote || "{saved}/{current}")
        .replace("{saved}", String(saved))
        .replace("{current}", String(current.length));
    }
    return undefined;
  };

  const isVi = language === "vi";
  const idCardFront = docs.cccd[0] || "";
  const idCardBack = docs.cccd[1] || "";
  const redStampedContract = docs.redContract;
  const cccdMismatch = mismatchNote("cccd", docs.cccd);

  const sections: GallerySection[] = [
    { key: "birthCert", label: docLabel(language, "birthCert"), images: docs.birthCert, emptyNote: mismatchNote("birthCert", docs.birthCert) },
    { key: "redContract", label: docLabel(language, "redContract"), images: redStampedContract, emptyNote: mismatchNote("redContract", redStampedContract) },
    { key: "idCardFront", label: isVi ? "Mặt trước CCCD" : "ID card front", images: idCardFront ? [idCardFront] : [], emptyNote: cccdMismatch || t.adminIdCardFrontMissing },
    { key: "idCardBack", label: isVi ? "Mặt sau CCCD" : "ID card back", images: idCardBack ? [idCardBack] : [], emptyNote: isVi ? "Chưa tải ảnh mặt sau" : "Back photo not uploaded yet" },
    { key: "personalCert", label: docLabel(language, "personalCert"), images: docs.personalCert, emptyNote: mismatchNote("personalCert", docs.personalCert) },
    { key: "deathCert", label: docLabel(language, "deathCert"), images: docs.deathCert, emptyNote: mismatchNote("deathCert", docs.deathCert) },
    {
      key: "face",
      label: t.adminFaceScanPhoto,
      images: will.faceSnapshot ? [will.faceSnapshot] : [],
      emptyNote: t.adminFaceNotVerified2,
    },
    {
      key: "fingerprint",
      label: t.adminFingerprintPhoto,
      images: [],
      emptyNote: t.adminFingerprintRemoved,
    },
    {
      key: "signatureBeneficiary",
      label: `${t.adminDigitalSignature} · ${will.signatures?.beneficiaryName || t.adminBeneficiaryFallback}`,
      images: will.signatures?.beneficiarySignature ? [will.signatures.beneficiarySignature] : [],
      emptyNote: t.adminNotSigned,
    },
    {
      key: "signatureRelative",
      label: `${t.adminDigitalSignature} · ${will.signatures?.relativeName || t.adminRelativeFallback}`,
      images: will.signatures?.relativeSignature ? [will.signatures.relativeSignature] : [],
      emptyNote: t.adminNotSigned,
    },
  ];

  const totalImages = sections.reduce((sum, s) => sum + s.images.length, 0);

  // Single unified, sequentially numbered master list — every section renders in a fixed
  // order ("1. ...", "2. ...", "3. ...") in the SAME pass, so no category (CCCD front/back,
  // birth certificate, contracts, certificates, signatures) can ever hide or replace another.
  return (
    <div className="mt-3 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground">
        {(t.adminAttachmentsCount || "{n}/{s}")
          .replace("{n}", String(totalImages))
          .replace("{s}", String(sections.length))}
      </p>
      {sections.map((section, index) => (
        <div key={section.key}>
          <p className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <IconImage width={13} height={13} />
            <span className="font-semibold text-foreground">{index + 1}.</span>
            {section.label}
            <span className="text-[10px] text-muted-foreground/70">
              ({section.images.length})
            </span>
          </p>
          {section.images.length > 0 ? (
            <div className="grid grid-cols-4 gap-2">
              {section.images.map((src, i) => (
                <GalleryThumb
                  key={i}
                  src={src}
                  brokenImg={brokenImg}
                  alt={`${index + 1}. ${section.label} ${i + 1}`}
                  isSignature={section.key.startsWith("signature")}
                  loadingLabel={t.attachProcessing}
                  onOpen={() => onPreview(src)}
                  openAriaLabel={`${t.adminOpenEnlarged} ${index + 1}. ${section.label} ${i + 1}`}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/50 px-3 py-2.5 text-[11px] text-muted-foreground">
              {section.emptyNote || t.adminNoPhotoYet}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function StatusPill({
  status,
  language,
}: {
  status: "approved" | "pending" | "rejected";
  language: Language;
}) {
  const tone =
    status === "approved"
      ? "success"
      : status === "pending"
        ? "warning"
        : status === "rejected"
          ? "error"
          : "neutral";
  return <Pill tone={tone as never}>{statusLabel(language, status)}</Pill>;
}

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={cx("font-medium text-foreground pl-clamp-1 text-right")}>
        {value || "—"}
      </span>
    </div>
  );
}
