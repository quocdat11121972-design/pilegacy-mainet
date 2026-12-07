"use client";

import { usePilegacy } from "@/contexts/pilegacy-context";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { getTranslation, LANGUAGE_OPTIONS } from "@/lib/pilegacy/i18n";
import { APP_NAME, APP_TAGLINE } from "@/lib/pilegacy/data";
import { Card } from "./ui";
import {
  IconShield,
  IconShieldCheck,
  IconClock,
  IconHeir,
  IconGift,
} from "./icons";

export function HomeScreen({ onProceed }: { onProceed: () => void }) {
  const { language, setLanguage, pushToast } = usePilegacy();
  const { username } = usePiAuth();
  const copy = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  return (
    <div className="pb-28">
      <div className="flex justify-end px-4 pt-3">
        <label className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-sm">
          <span aria-hidden="true">{LANGUAGE_OPTIONS.find((option) => option.id === language)?.flag}</span>
          <span className="sr-only">{copy("language")}</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)} className="bg-transparent outline-none">
            {LANGUAGE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.flag} {option.label}</option>)}
          </select>
        </label>
      </div>
      {/* Hero */}
      <section className="pl-hero-grad pl-banner-pattern px-5 pb-8 pt-10 text-center text-white pl-safe-top">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
          <IconShieldCheck width={14} height={14} />
          {copy("heroBadge")}
        </div>
        <h1 className="pl-brand-gold text-4xl font-bold leading-tight text-balance">{APP_NAME}</h1>
        <p className="pl-fade-in pl-greeting-purple mt-3 text-sm font-semibold">
          {username ? `${copy("welcomeUser")}, ${username}` : copy("welcomeGuest")}
        </p>
          <p className="pl-assistant-orange mt-1 text-sm font-semibold">
            {copy("aiTagline")}
          </p>
          <p className="pl-tagline-blue mx-auto mt-3 max-w-xs text-center text-lg font-bold leading-snug text-balance">
            {copy("appSubtitle")}
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-white/80">{copy("tagline")}</p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/85">{copy("heroText")}</p>
      </section>

      <div className="mx-auto -mt-5 max-w-md space-y-4 px-4">

        {/* Two profile types */}
        <div className="grid grid-cols-2 gap-3">
          <div className="pl-service-card pl-fade-up rounded-2xl shadow-[0_8px_20px_-6px_oklch(0.6_0.13_155/0.35)]">
            <div className="pl-service-card-inner flex h-full flex-col rounded-2xl p-4">
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[oklch(0.6_0.13_155/0.16)] text-[oklch(0.42_0.12_155)]">
                <IconHeir width={22} height={22} />
              </div>
              <p className="text-sm font-bold text-[oklch(0.42_0.14_155)]">{copy("inheritance")}</p>
              <p className="mt-1 text-xs leading-relaxed text-[oklch(0.42_0.08_155)]">{copy("inheritanceDesc")}</p>
            </div>
          </div>
          <div className="pl-service-card pl-fade-up rounded-2xl shadow-[0_8px_20px_-6px_oklch(0.6_0.13_155/0.35)]">
            <div className="pl-service-card-inner flex h-full flex-col rounded-2xl p-4">
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[oklch(0.6_0.13_155/0.16)] text-[oklch(0.42_0.12_155)]">
                <IconGift width={22} height={22} />
              </div>
              <p className="text-sm font-bold text-[oklch(0.42_0.14_155)]">{copy("gift")}</p>
              <p className="mt-1 text-xs leading-relaxed text-[oklch(0.42_0.08_155)]">{copy("giftDesc")}</p>
            </div>
          </div>
        </div>

        {/* How it works */}
        <div>
          <p className="mb-2 px-1 text-sm font-semibold text-[#1976D2]">
            {copy("how")}
          </p>
          <div className="space-y-2.5">
            <HowRow
              icon={<IconClock width={20} height={20} />}
              title={copy("countdown")}
              titleClassName="text-[#7B1FA2]"
              desc={copy("countdownDesc")}
            />
            <HowRow
              icon={<IconShield width={20} height={20} />}
              title={copy("transfer")}
              titleClassName="text-[#7B1FA2]"
              desc={copy("transferDesc")}
            />
          </div>
        </div>

      </div>
    </div>
  );
}

function HowRow({
  icon,
  title,
  titleClassName,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  titleClassName?: string;
  desc: string;
}) {
  return (
    <Card className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
        {icon}
      </div>
      <div>
        <p className={`text-sm font-semibold ${titleClassName ?? "text-foreground"}`}>
          {title}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      </div>
    </Card>
  );
}
