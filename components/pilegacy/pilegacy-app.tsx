"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AdGateProvider, useAdGate } from "./ad-gate";
import { MyFilesScreen } from "./my-files-screen";
import { PilegacyProvider, usePilegacy } from "@/contexts/pilegacy-context";
import type { TabId } from "@/lib/pilegacy/data";
import { translations } from "@/lib/pilegacy/i18n";
import { BottomNav } from "./bottom-nav";
import { HomeScreen } from "./home-screen";
import { AccountScreen } from "./account-screen";
import { CreateScreen } from "./create-screen";
import { ChatScreen } from "./chat-screen";
import { AdminScreen } from "./admin-screen";
import { LoadingScreen, ToastHost } from "./feedback";
import { IconGrid } from "./icons";
import ErrorMonitor from "./error-monitor";

const ADMIN_PASSWORD = "19062006@ThuyTu";

function AdminGate({ onUnlock, onBack }: { onUnlock: () => void; onBack: () => void }) {
  const { language } = usePilegacy();
  const t = translations[language];
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) { setError(false); onUnlock(); } else { setError(true); setPassword(""); }
  };
  return <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-background px-5"><div className="w-full"><button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition hover:bg-accent" aria-label={t.backToPreviousScreen}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>{t.backButtonShort}</button><form onSubmit={submit} className="w-full rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="mb-5 text-center"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary"><IconGrid width={26} height={26} /></div><h1 className="pl-title-purple text-xl font-bold">{t.adminAccessTitle}</h1><p className="mt-1 text-sm text-muted-foreground">{t.adminAccessDesc}</p></div><label className="pl-title-purple block text-sm font-medium">{t.adminPasswordLabel}<input type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(false); }} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30" autoComplete="current-password" autoFocus /></label>{error && <p className="mt-2 text-sm text-destructive">{t.adminPasswordWrong}</p>}<button type="submit" className="mt-4 h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">{t.adminLoginButton}</button></form></div></main>;
}

function OpeningAdScreen({ onDone }: { onDone: () => void }) {
  const { language } = usePilegacy();
  const { requestAd, status } = useAdGate();
  const started = useRef(false);
  const vi = language !== "en";
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    requestAd(onDone);
  }, [requestAd, onDone]);
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="pl-brand-gold text-lg font-bold">PiLegacy</p>
      <p className="text-sm leading-6 text-muted-foreground">
        {vi ? "Xem một quảng cáo Pi ngắn để vào ứng dụng." : "Watch a short Pi ad to enter the app."}
      </p>
      {status === "idle" && (
        <button
          type="button"
          onClick={() => requestAd(onDone)}
          className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          {vi ? "Xem quảng cáo" : "Watch ad"}
        </button>
      )}
    </main>
  );
}

function AppInner() {
  const { ready, language } = usePilegacy();
  const { requestAd } = useAdGate();
  const t = translations[language];
  const [tab, setTab] = useState<TabId>("home");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [entered, setEntered] = useState(false);
  const handleEntered = useCallback(() => setEntered(true), []);
  if (tab === "admin" && !adminUnlocked) return <AdminGate onUnlock={() => setAdminUnlocked(true)} onBack={() => setTab("dashboard")} />;
  if (!ready) return <LoadingScreen label={t.preparingAppLabel} />;
  if (!entered) return <OpeningAdScreen onDone={handleEntered} />;
  return <div className="mx-auto min-h-screen max-w-md bg-background">{tab === "home" && <HomeScreen onProceed={() => requestAd(() => setTab("dashboard"))} />}{tab === "files" && <MyFilesScreen />}{tab === "create" && <><AccountScreen /><div className="px-4 pb-28"><button type="button" onClick={() => requestAd(() => setTab("admin"))} className="w-full rounded-xl border border-border bg-card py-2.5 text-sm font-medium text-muted-foreground">{language === "en" ? "Admin" : "Quản trị viên"}</button></div></>}{tab === "dashboard" && <ErrorMonitor language={language}><CreateScreen /></ErrorMonitor>}{tab === "chat" && <ChatScreen />}{tab === "admin" && <AdminScreen onBack={() => setTab("dashboard")} />}<BottomNav active={tab} onChange={setTab} /><ToastHost /></div>;
}

export function PilegacyApp() { return <PilegacyProvider><AdGateProvider><AppInner /></AdGateProvider></PilegacyProvider>; }
