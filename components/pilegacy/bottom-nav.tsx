"use client";

import type { ReactElement } from "react";
import type { TabId } from "@/lib/pilegacy/data";
import { usePilegacy } from "@/contexts/pilegacy-context";
import { cx } from "./ui";
import { IconHome, IconDoc, IconGauge, IconGrid, IconSparkle } from "./icons";

type NavTab = {
  id: TabId;
  label: { vi: string; en: string };
  icon: (p: { width: number; height: number }) => ReactElement;
};

const TABS: NavTab[] = [
  { id: "home", label: { vi: "Trang chủ", en: "Home" }, icon: (p) => <IconHome {...p} /> },
  { id: "dashboard", label: { vi: "Tạo hồ sơ", en: "Create" }, icon: (p) => <IconGauge {...p} /> },
  { id: "files", label: { vi: "Hồ sơ của tôi", en: "My files" }, icon: (p) => <IconDoc {...p} /> },
  { id: "create", label: { vi: "Tài khoản", en: "Account" }, icon: (p) => <IconGrid {...p} /> },
  { id: "chat", label: { vi: "Trợ lý AI", en: "AI Assistant" }, icon: (p) => <IconSparkle {...p} /> },
];

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (t: TabId) => void;
}) {
  const { language } = usePilegacy();
  const lang = language === "en" ? "en" : "vi";
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur pl-safe-bottom">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-1">
        {TABS.map((t) => {
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              aria-current={isActive ? "page" : undefined}
              className={cx(
                "pl-press flex flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[11px] font-medium leading-tight",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              {t.icon({ width: 22, height: 22 })}
              <span className="text-center">{t.label[lang]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
