"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { Button } from "./ui";

type AdStatus = "idle" | "loading" | "failed";

interface AdGateValue {
  /** Chiếu 1 quảng cáo Pi; chỉ chạy `onDone` khi quảng cáo đã chiếu xong. */
  requestAd: (onDone: () => void) => void;
  status: AdStatus;
}

const AdGateContext = createContext<AdGateValue | null>(null);

const AD_CHECK_TIMEOUT_MS = 3000;
const AD_SHOW_TIMEOUT_MS = 20000;

const copy = {
  vi: {
    loading: "Đang tải quảng cáo Pi...",
    loadingHint: "Vui lòng xem hết quảng cáo để tiếp tục.",
    failed: "Đang tải quảng cáo Pi... Vui lòng thử lại sau giây lát.",
    retry: "Thử lại quảng cáo",
    cancel: "Đóng",
  },
  en: {
    loading: "Loading Pi ad...",
    loadingHint: "Please watch the whole ad to continue.",
    failed: "Loading Pi ad... Please try again in a moment.",
    retry: "Retry ad",
    cancel: "Close",
  },
} as const;

export function AdGateProvider({ children }: { children: ReactNode }) {
  const auth = usePiAuth();
  const { language } = usePilegacy();
  const t = copy[language === "en" ? "en" : "vi"];
  const [status, setStatus] = useState<AdStatus>("idle");
  const pendingRef = useRef<(() => void) | null>(null);
  const busyRef = useRef(false);
  const runIdRef = useRef(0);
  const sdk = auth?.sdk ?? null;

  const proceed = useCallback(() => {
    const done = pendingRef.current;
    pendingRef.current = null;
    busyRef.current = false;
    setStatus("idle");
    done?.();
  }, []);

  const run = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setStatus("loading");
    const token = ++runIdRef.current;
    const withTimeout = <T,>(p: Promise<T>, ms: number) =>
      Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
    try {
      const supported = sdk ? await withTimeout(sdk.isAdNetworkSupported(), AD_CHECK_TIMEOUT_MS) : false;
      if (supported) await withTimeout(sdk!.showInterstitial(), AD_SHOW_TIMEOUT_MS);
    } catch {
      // Quảng cáo lỗi hoặc quá thời gian: vẫn cho người dùng đi tiếp
    }
    if (token !== runIdRef.current || !busyRef.current) return;
    proceed();
  }, [sdk, proceed]);

  const requestAd = useCallback(
    (onDone: () => void) => {
      if (busyRef.current) return;
      pendingRef.current = onDone;
      void run();
    },
    [run],
  );

  const cancel = () => {
    runIdRef.current++;
    proceed();
  };

  return (
    <AdGateContext.Provider value={{ requestAd, status }}>
      {children}
      {status !== "idle" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-live="polite"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 px-6 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
            {status === "loading" ? (
              <>
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm font-semibold text-foreground">{t.loading}</p>
                <p className="text-xs leading-5 text-muted-foreground">{t.loadingHint}</p>
                <Button full variant="outline" onClick={cancel}>
                  {t.cancel}
                </Button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </AdGateContext.Provider>
  );
}

export function useAdGate(): AdGateValue {
  const ctx = useContext(AdGateContext);
  if (!ctx) throw new Error("useAdGate must be used inside AdGateProvider");
  return ctx;
}
