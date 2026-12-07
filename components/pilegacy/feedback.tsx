"use client";

import type { ReactNode } from "react";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { getTranslation } from "@/lib/pilegacy/i18n";
import {
  IconShield,
  IconSpinner,
  IconClose,
  IconCheckCircle,
  IconAlert,
} from "./icons";
import { cx, IconButton } from "./ui";
import type { Toast } from "@/lib/pilegacy/data";

export function LoadingScreen({ label }: { label?: string }) {
  const { language } = usePilegacy();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <IconShield width={30} height={30} />
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <IconSpinner className="pl-spin" width={16} height={16} />
        {label || getTranslation(language, "loading")}
      </div>
    </div>
  );
}

export function StorageNotice() {
  const { storageTrouble, language } = usePilegacy();
  if (!storageTrouble) return null;
  return (
    <div className="fixed bottom-24 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl bg-accent px-3.5 py-2.5 text-center text-xs font-medium text-accent-foreground shadow-lg pl-toast-in">
      {getTranslation(language, "savingNotice")}
    </div>
  );
}

export function ToastHost() {
  const { toasts, dismissToast } = usePilegacy();
  return (
    <div className="pointer-events-none fixed left-1/2 top-3 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 pl-safe-top">
      {toasts.map((t) => (
        <ToastRow key={t.id} toast={t} onClose={() => dismissToast(t.id)} />
      ))}
    </div>
  );
}

function ToastRow({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const { language } = usePilegacy();
  const tones: Record<Toast["tone"], string> = {
    info: "bg-card text-foreground border-border",
    success: "bg-success text-success-foreground border-transparent",
    warning: "bg-accent text-accent-foreground border-transparent",
    error: "bg-destructive text-destructive-foreground border-transparent",
  };
  return (
    <div
      className={cx(
        "pointer-events-auto flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium shadow-lg pl-toast-in",
        tones[toast.tone],
      )}
    >
      {toast.tone === "success" && <IconCheckCircle width={18} height={18} />}
      {toast.tone === "error" && <IconAlert width={18} height={18} />}
      <span className="flex-1">{toast.message}</span>
      <button aria-label={getTranslation(language, "closeLabel")} onClick={onClose} className="opacity-70">
        <IconClose width={16} height={16} />
      </button>
    </div>
  );
}

export function Overlay({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { language } = usePilegacy();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background pl-fade-in">
      <header className="flex items-center gap-2 border-b border-border bg-card px-3 py-3 pl-safe-top">
        <IconButton ariaLabel={getTranslation(language, "closeLabel")} onClick={onClose}>
          <IconClose width={22} height={22} />
        </IconButton>
        <h1 className="pl-title-purple flex-1 text-base font-semibold">{title}</h1>
      </header>
      <div className="flex-1 overflow-y-auto pl-no-scrollbar">{children}</div>
      {footer && (
        <footer className="border-t border-border bg-card p-4 pl-safe-bottom">
          {footer}
        </footer>
      )}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  tone = "primary",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: "primary" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { language } = usePilegacy();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-6 pl-fade-in">
      <div className="w-full max-w-sm rounded-2xl bg-card p-5 shadow-xl pl-pop">
        <h3 className="pl-title-purple text-base font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onCancel}
            className="pl-press flex-1 rounded-xl border border-border py-2.5 text-sm font-semibold text-foreground"
          >
            {getTranslation(language, "cancel")}
          </button>
          <button
            onClick={onConfirm}
            className={cx(
              "pl-press flex-1 rounded-xl py-2.5 text-sm font-semibold text-primary-foreground",
              tone === "danger" ? "bg-destructive" : "bg-primary",
            )}
          >
            {confirmLabel ?? getTranslation(language, "confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
