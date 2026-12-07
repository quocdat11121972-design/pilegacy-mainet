"use client";

import { usePilegacy } from "@/contexts/pilegacy-context";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { PRODUCT_CONFIG } from "@/lib/product-config";
import { DOC_LABEL, statusLabel, type DocSlot } from "@/lib/pilegacy/data";
import { Card, EmptyState } from "./ui";
import { IconDoc } from "./icons";

const SLOTS: DocSlot[] = ["redContract", "cccd", "birthCert", "personalCert", "deathCert"];

const copy = {
  vi: {
    title: "Hồ sơ của tôi",
    desc: "Danh sách di chúc, ảnh tài liệu đã lưu và phí xử lý hồ sơ.",
    willsTitle: "Di chúc",
    empty: "Bạn chưa có hồ sơ di chúc nào.",
    emptyDesc: "Mở tab Tạo hồ sơ để bắt đầu.",
    beneficiary: "Người thụ hưởng",
    amount: "Số Pi",
    submittedAt: "Ngày gửi",
    docsTitle: "Ảnh tài liệu",
    noDocs: "Chưa có ảnh tài liệu.",
    feeTitle: "Phí xử lý hồ sơ",
    fee: "Phí",
    credit: "Lượt đã thanh toán chưa dùng",
    feeNote: "Phí được thanh toán qua Pi ở bước gửi hồ sơ, sau khi xem quảng cáo Pi.",
  },
  en: {
    title: "My files",
    desc: "Your wills, saved document photos and the processing fee.",
    willsTitle: "Wills",
    empty: "You have no will files yet.",
    emptyDesc: "Open the Create tab to get started.",
    beneficiary: "Beneficiary",
    amount: "Pi amount",
    submittedAt: "Submitted",
    docsTitle: "Document photos",
    noDocs: "No document photos yet.",
    feeTitle: "Processing fee",
    fee: "Fee",
    credit: "Paid credits not yet used",
    feeNote: "The fee is paid with Pi at the submit step, after watching a Pi ad.",
  },
} as const;

export function MyFilesScreen() {
  const { will, docs, language } = usePilegacy();
  const auth = usePiAuth();
  const t = copy[language === "en" ? "en" : "vi"];
  const product = auth?.products?.find((p) => p.id === PRODUCT_CONFIG.PRODUCT_6ad822eedf6fb8c6f370b233);
  const credit =
    (product && auth?.restoredPurchases?.purchases?.find((p) => p.productId === product.slug)?.quantity) ?? 0;
  const photos = SLOTS.flatMap((slot) => (docs[slot] ?? []).map((src, index) => ({ slot, src, index })));

  return (
    <main className="mx-auto min-h-screen max-w-md space-y-4 bg-background px-4 pb-28 pt-6">
      <header className="space-y-1">
        <p className="pl-brand-gold text-sm font-bold">PiLegacy</p>
        <h1 className="pl-title-purple text-2xl font-bold">{t.title}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{t.desc}</p>
      </header>

      <section className="space-y-2" aria-labelledby="files-wills">
        <h2 id="files-wills" className="pl-title-purple text-base font-bold">
          {t.willsTitle}
        </h2>
        {will ? (
          <Card className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">
                {will.type === "gift" ? (language === "en" ? "Gift" : "Tặng cho") : language === "en" ? "Inheritance" : "Thừa kế"}
              </span>
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                {statusLabel(language, will.status)}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>
                <dt>{t.beneficiary}</dt>
                <dd className="font-medium text-foreground">{will.beneficiary.name || "-"}</dd>
              </div>
              <div>
                <dt>{t.amount}</dt>
                <dd className="font-medium text-foreground">{will.piAmount || "-"} π</dd>
              </div>
              <div>
                <dt>{t.submittedAt}</dt>
                <dd className="font-medium text-foreground">
                  {will.submittedAt ? new Date(will.submittedAt).toLocaleDateString(language === "en" ? "en-US" : "vi-VN") : "-"}
                </dd>
              </div>
            </dl>
          </Card>
        ) : (
          <EmptyState icon={<IconDoc width={26} height={26} />} title={t.empty} desc={t.emptyDesc} />
        )}
      </section>

      <section className="space-y-2" aria-labelledby="files-docs">
        <h2 id="files-docs" className="pl-title-purple text-base font-bold">
          {t.docsTitle}
        </h2>
        {photos.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.noDocs}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {photos.map(({ slot, src, index }) => (
              <a
                key={`${slot}-${index}`}
                href={src}
                target="_blank"
                rel="noreferrer"
                className="block aspect-square overflow-hidden rounded-lg border border-border bg-muted"
              >
                <img src={src} alt={`${DOC_LABEL[slot]} ${index + 1}`} className="h-full w-full object-cover" loading="lazy" />
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2" aria-labelledby="files-fee">
        <h2 id="files-fee" className="pl-title-purple text-base font-bold">
          {t.feeTitle}
        </h2>
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{product?.name ?? t.fee}</span>
            <span className="font-semibold text-primary">{product ? product.price_in_pi : 1} π</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t.credit}</span>
            <span className="font-semibold text-foreground">{credit}</span>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">{t.feeNote}</p>
        </Card>
      </section>
    </main>
  );
}
