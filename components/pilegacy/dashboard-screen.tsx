"use client";

import { useState } from "react";
import { usePilegacy } from "@/contexts/pilegacy-context";
import {
  CYCLE_DAYS,
  STATUS_TONE,
  countdownFor,
  formatDateTime,
  formLabel,
  pad2,
  statusLabel,
  typeLabel,
  type Will,
} from "@/lib/pilegacy/data";
import { Button, Card, Pill, cx } from "./ui";
import { EmptyState } from "./ui";
import { ConfirmDialog } from "./feedback";
import { t, type Language } from "@/lib/pilegacy/i18n";
import {
  IconGauge,
  IconClock,
  IconCheckCircle,
  IconUser,
  IconMail,
  IconPhone,
  IconAlert,
  IconUsers,
  IconDoc,
  IconPin,
  IconPi,
  IconWallet,
  IconId,
} from "./icons";

export function DashboardScreen({ onCreate }: { onCreate: () => void }) {
  const { will, now, cancelWill, checkIn, pushToast, language } = usePilegacy();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const tr = (key: Parameters<typeof t>[1]) => t(language, key);

  if (!will || will.status === "cancelled") {
    return (
      <div className="pb-28 pt-6">
        <EmptyState
          icon={<IconGauge width={28} height={28} />}
          title={will?.status === "cancelled" ? tr("dashCancelled") : tr("dashNoProfile")}
          desc={tr("dashNoProfileDesc")}
          action={
            <Button onClick={onCreate}>
              <IconDoc width={18} height={18} />
              {tr("dashCreateProfile")}
            </Button>
          }
        />
      </div>
    );
  }

  const cd = countdownFor(will, now);
  const approved = will.status === "approved";
  const activeLabel = approved
    ? cd.expired
      ? tr("dashPendingActivation")
      : tr("dashActive")
    : statusLabel(language, will.status);

  return (
    <div className="pb-28">
      {/* header */}
      <section className="pl-hero-grad px-5 pb-16 pt-10 text-white pl-safe-top">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-white/70">{tr("dashboard")}</p>
            <h1 className="text-xl font-bold text-[#e4b8f5]">
              {typeLabel(language, will.type)} · {formLabel(language, will.form)}
            </h1>
          </div>
          <StatusChip will={will} expired={approved && cd.expired} language={language} />
        </div>
      </section>

      <div className="mx-auto -mt-10 max-w-md space-y-4 px-4">
        {/* Countdown */}
        <Card
          className={cx(
            "pl-fade-up text-center",
            approved && !cd.expired && "ring-2 ring-primary/40",
          )}
        >
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <IconClock width={14} height={14} />
            {tr("dashCountdown").replace("{n}", String(CYCLE_DAYS))}
          </div>

          {approved ? (
            cd.expired ? (
              <div className="py-4">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive-soft text-destructive pl-pop">
                  <IconAlert width={34} height={34} />
                </div>
                <p className="text-lg font-bold text-destructive">
                  {tr("dashExpired")}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tr("dashExpiredDesc").replace("{n}", String(CYCLE_DAYS))}
                </p>
                {will.transferTriggeredAt > 0 && (
                  <p className="mt-2 text-xs font-medium text-destructive">
                    {tr("dashTriggeredAt")}: {formatDateTime(will.transferTriggeredAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="py-3">
                <div className="grid grid-cols-4 gap-2">
                  <TimeBox value={cd.days} label={tr("dashDay")} />
                  <TimeBox value={cd.hours} label={tr("dashHour")} />
                  <TimeBox value={cd.minutes} label={tr("dashMinute")} />
                  <TimeBox value={cd.seconds} label={tr("dashSecond")} />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {tr("dashRemaining").replace("{n}", String(CYCLE_DAYS))}
                </p>
                <button
                  type="button"
                  disabled={checkingIn}
                  onClick={() => {
                    setCheckingIn(true);
                    checkIn();
                    window.setTimeout(() => setCheckingIn(false), 600);
                  }}
                  className="pl-checkin-btn mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98] disabled:opacity-60"
                >
                  <IconCheckCircle width={22} height={22} />
                  {checkingIn ? tr("dashCheckingIn") : tr("dashCheckInNow")}
                </button>
              </div>
            )
          ) : (
            <div className="py-6">
              <p className="text-3xl font-bold text-muted-foreground pl-nums">
                {pad2(CYCLE_DAYS)}:00:00:00
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {tr("dashWillStart")}
              </p>
            </div>
          )}


        </Card>

        {approved && !cd.expired && (
          <p className="px-1 text-center text-[11px] leading-5 text-muted-foreground">
            {tr("dashLastCheckIn")}: {formatDateTime(will.lastCheckInAt || will.approvedAt)}
            . {tr("dashProofNote").replace("{n}", String(CYCLE_DAYS))}
          </p>
        )}

        {/* Status card */}
        <Card>
          <div className="flex items-center gap-3">
            <div
              className={cx(
                "flex h-11 w-11 items-center justify-center rounded-xl",
                approved && !cd.expired
                  ? "bg-success-soft text-success"
                  : cd.expired
                    ? "bg-destructive-soft text-destructive"
                    : "bg-warning-soft text-accent-foreground",
              )}
            >
              {approved && !cd.expired ? (
                <IconCheckCircle width={24} height={24} />
              ) : cd.expired ? (
                <IconAlert width={24} height={24} />
              ) : (
                <IconClock width={24} height={24} />
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">{tr("dashStatus")}</p>
              <p className="text-sm font-semibold text-foreground">
                {activeLabel}
              </p>
            </div>
          </div>
          {will.status === "rejected" && will.rejectReason && (
            <p className="mt-3 rounded-lg bg-destructive-soft px-3 py-2 text-xs text-destructive">
              {tr("dashRejectReason")}: {will.rejectReason}
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <InfoMini label={tr("dashSubmittedAt")} value={formatDateTime(will.submittedAt)} />
            <InfoMini
              label={tr("dashApprovedAt")}
              value={will.approvedAt ? formatDateTime(will.approvedAt) : "—"}
            />
          </div>
        </Card>

        {/* Beneficiary */}
        <div>
          <p className="mb-2 px-1 text-sm font-semibold text-muted-foreground">
            {tr("dashBeneficiary")}
          </p>
          <Card className="space-y-1">
            <BenRow icon={<IconUser width={16} height={16} />} label={tr("dashFullName")} value={will.beneficiary.name} />
            {will.type === "gift" && (
              <>
                <BenRow icon={<IconPhone width={16} height={16} />} label={tr("dashDonorPhone")} value={will.beneficiary.phone} />
                <BenRow icon={<IconMail width={16} height={16} />} label={tr("dashDonorGmail")} value={will.beneficiary.gmail} />
              </>
            )}
            {will.type === "inheritance" && will.form === "contract" && (
              <>
                <BenRow icon={<IconPin width={16} height={16} />} label={tr("dashResidence")} value={will.beneficiary.address} />
                <BenRow icon={<IconPi width={16} height={16} />} label={tr("dashPiAccount")} value={will.beneficiary.piAccount} />
                <BenRow icon={<IconWallet width={16} height={16} />} label={tr("dashPiWallet")} value={will.beneficiary.piWallet} mono />
                <BenRow icon={<IconId width={16} height={16} />} label={tr("dashCccd")} value={will.beneficiary.cccd} />
              </>
            )}
            {will.type === "inheritance" && will.form === "no_contract" && (
              <BenRow icon={<IconId width={16} height={16} />} label={tr("dashCccd")} value={will.beneficiary.cccd} />
            )}
            {will.form === "no_contract" && will.beneficiary.kin.length > 0 && (
              <div className="flex items-start gap-2 pt-2">
                <span className="mt-0.5 text-muted-foreground">
                  <IconUsers width={16} height={16} />
                </span>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">{tr("dashKin")}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {will.beneficiary.kin.map((k) => (
                      <Pill key={k.id} tone="neutral">
                        {k.name}
                        {k.relation ? ` · ${k.relation}` : ""}
                      </Pill>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Cancel */}
        {will.status === "pending" && (
          <Button
            variant="outline"
            full
            className="text-destructive"
            onClick={() => setConfirmCancel(true)}
          >
            {tr("dashCancelProfile")}
          </Button>
        )}

      </div>

      <ConfirmDialog
        open={confirmCancel}
        title={tr("dashCancelConfirmTitle")}
        message={tr("dashCancelConfirmMsg")}
        confirmLabel={tr("dashCancelProfile")}
        tone="danger"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          cancelWill();
          setConfirmCancel(false);
          pushToast(tr("dashCancelledToast"), "info");
        }}
      />
    </div>
  );
}

function StatusChip({ will, expired, language }: { will: Will; expired: boolean; language: Language }) {
  if (will.status === "approved") {
    return expired ? (
      <Pill tone="error">{t(language, "dashWaitingTransfer")}</Pill>
    ) : (
      <Pill tone="success">{t(language, "dashActive")}</Pill>
    );
  }
  const tone = STATUS_TONE[will.status];
  const pillTone =
    tone === "success"
      ? "success"
      : tone === "warning"
        ? "warning"
        : tone === "error"
          ? "error"
          : "neutral";
  return <Pill tone={pillTone as never}>{statusLabel(language, will.status)}</Pill>;
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl bg-primary px-1 py-3 text-primary-foreground">
      <p className="text-2xl font-bold pl-nums">{pad2(value)}</p>
      <p className="mt-0.5 text-[10px] font-medium text-primary-foreground/70">
        {label}
      </p>
    </div>
  );
}

function InfoMini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-2">
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium text-foreground pl-clamp-1">{value}</p>
    </div>
  );
}

function BenRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <span className="text-muted-foreground">{icon}</span>
      <span className="w-20 shrink-0 text-xs text-muted-foreground">{label}</span>
      <span
        className={cx(
          "flex-1 text-right text-sm font-medium text-foreground pl-clamp-1",
          mono && "font-mono text-xs",
        )}
      >
        {value || "—"}
      </span>
    </div>
  );
}
