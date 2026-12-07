"use client";

import { useState } from "react";
import { Button } from "./ui";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { PRODUCT_CONFIG } from "@/lib/product-config";
import { usePilegacy } from "@/contexts/pilegacy-context";

type Props = {
  disabled?: boolean;
  submitting?: boolean;
  onSubmit: () => void | Promise<void>;
};

const copy = {
  vi: {
    watchAd: "Xem quảng cáo Pi",
    adRunning: "Đang tải quảng cáo Pi...",
    adNotReady: "Đang tải quảng cáo Pi... Vui lòng thử lại sau giây lát.",
    retryAd: "Thử lại quảng cáo",
    adHint: "Xem hết quảng cáo để mở bước thanh toán phí xử lý hồ sơ.",
    pay: "Thanh toán {price} π & gửi kiểm duyệt",
    paid: "Gửi kiểm duyệt (đã thanh toán)",
    paying: "Đang thanh toán...",
    submitting: "Đang gửi...",
    productMissing: "Không tìm thấy sản phẩm thanh toán. Vui lòng thử lại sau.",
    cancelled: "Bạn đã hủy thanh toán.",
    failed: "Thanh toán không thành công. Vui lòng thử lại.",
    success: "Thanh toán thành công.",
    fee: "Phí xử lý hồ sơ",
  },
  en: {
    watchAd: "Watch Pi ad",
    adRunning: "Loading Pi ad...",
    adNotReady: "Loading Pi ad... Please try again in a moment.",
    retryAd: "Retry ad",
    adHint: "Finish the ad to unlock the processing fee payment.",
    pay: "Pay {price} π & submit for review",
    paid: "Submit for review (paid)",
    paying: "Processing payment...",
    submitting: "Submitting...",
    productMissing: "Payment product not found. Please try again later.",
    cancelled: "Payment was cancelled.",
    failed: "Payment failed. Please try again.",
    success: "Payment successful.",
    fee: "Processing fee",
  },
} as const;

export function PaySubmitButton({ disabled, submitting, onSubmit }: Props) {
  const auth = usePiAuth();
  const { pushToast, language } = usePilegacy();
  const t = copy[language === "en" ? "en" : "vi"];
  const [adWatching, setAdWatching] = useState(false);
  const [adDone, setAdDone] = useState(false);
  const [adNotReady, setAdNotReady] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paidThisSession, setPaidThisSession] = useState(false);

  const sdk = auth?.sdk ?? null;
  const product = auth?.products?.find((p) => p.id === PRODUCT_CONFIG.PRODUCT_6ad822eedf6fb8c6f370b233);
  const restoredQuantity =
    (product && auth?.restoredPurchases?.purchases?.find((p) => p.productId === product.slug)?.quantity) ?? 0;
  const hasCredit = paidThisSession || restoredQuantity > 0;

  const handleWatchAd = async () => {
    if (adWatching) return;
    setAdWatching(true);
    setAdNotReady(false);
    try {
      const supported = sdk ? await sdk.isAdNetworkSupported() : false;
      const finished = supported ? await sdk!.showInterstitial() : false;
      if (finished) {
        setAdDone(true);
      } else {
        setAdNotReady(true);
      }
    } catch {
      setAdNotReady(true);
    } finally {
      setAdWatching(false);
    }
  };

  const submitAndConsume = async () => {
    await onSubmit();
    try {
      if (product && sdk) await sdk.state.consume(product.slug, 1);
    } catch {
      // Việc trừ lượt dùng thất bại không được chặn hồ sơ đã gửi thành công.
    }
    setPaidThisSession(false);
  };

  const handlePay = async () => {
    if (!product || !sdk || paying) return;
    setPaying(true);
    try {
      const result = await sdk.makePurchase(product.slug);
      if (result.ok) {
        pushToast(t.success, "success");
        setPaidThisSession(true);
        await submitAndConsume();
      }
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      pushToast(code === "purchase_cancelled" ? t.cancelled : t.failed, "warning");
    } finally {
      setPaying(false);
    }
  };

  const priceText = product ? String(product.price_in_pi) : "1";
  const busy = paying || Boolean(submitting);

  if (hasCredit) {
    return (
      <Button full disabled={disabled || busy} onClick={submitAndConsume}>
        {busy ? t.submitting : t.paid}
      </Button>
    );
  }

  if (!adDone) {
    return (
      <div className="space-y-2">
        <p className="text-xs leading-5 text-muted-foreground">{t.adHint}</p>
        {adNotReady && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {t.adNotReady}
          </p>
        )}
        <Button full variant="outline" disabled={disabled || adWatching || !sdk} onClick={handleWatchAd}>
          {adWatching ? t.adRunning : adNotReady ? t.retryAd : t.watchAd}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {product ? (
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3 text-xs">
          <span className="font-medium text-foreground">{product.name ?? t.fee}</span>
          <span className="font-semibold text-primary">{priceText} π</span>
        </div>
      ) : (
        <p className="text-xs font-medium text-destructive">{t.productMissing}</p>
      )}
      <Button full disabled={disabled || !product || !sdk || busy} onClick={handlePay}>
        {paying ? t.paying : submitting ? t.submitting : t.pay.replace("{price}", priceText)}
      </Button>
    </div>
  );
}
