"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconSparkle, IconSend, IconCamera, IconClose, IconAlert, IconCheckCircle, IconSpinner, IconMic } from "./icons";
import { Button, Field, TextInput, cx } from "./ui";
import { usePilegacy } from "@/contexts/pilegacy-context";
import type { DocumentVerificationResult } from "@/app/api/pilegacy/verify-document/route";
import { localAnswer } from "@/lib/pilegacy/ai-fallback";
import { t, type Language } from "@/lib/pilegacy/i18n";

type ChatMessage =
  | { id: string; from: "user"; kind: "text"; text: string }
  | { id: string; from: "user"; kind: "image"; text: string; imagePreview: string }
  | { id: string; from: "ai"; kind: "text"; text: string }
  | { id: string; from: "ai"; kind: "verification"; result: DocumentVerificationResult };

function welcomeMessage(language: Language): ChatMessage {
  return { id: "welcome", from: "ai", kind: "text", text: t(language, "chatWelcome") };
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read_failed"));
    reader.readAsDataURL(file);
  });
}

const RISK_CLASS: Record<DocumentVerificationResult["overallRisk"], string> = {
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  high: "border-destructive/30 bg-destructive/10 text-destructive",
};

function VerificationCard({ result, language }: { result: DocumentVerificationResult; language: Language }) {
  const tr = (key: Parameters<typeof t>[1]) => t(language, key);
  const RISK_LABEL: Record<DocumentVerificationResult["overallRisk"], string> = {
    low: tr("chatRiskLow"),
    medium: tr("chatRiskMedium"),
    high: tr("chatRiskHigh"),
  };
  const MATCH_LABEL: Record<"match" | "mismatch" | "unknown", string> = {
    match: tr("chatMatch"),
    mismatch: tr("chatMismatch"),
    unknown: tr("chatUnknown"),
  };
  const fields: Array<{ key: "fullName" | "dob" | "idNumber"; label: string }> = [
    { key: "fullName", label: tr("chatReadName") },
    { key: "dob", label: tr("chatReadDob") },
    { key: "idNumber", label: tr("chatReadId") },
  ];
  return (
    <div className="w-full max-w-[90%] space-y-3 rounded-2xl border border-border bg-card p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold text-foreground">{tr("chatResult")}</p>
        <span className={cx("rounded-full border px-2.5 py-1 text-xs font-semibold", RISK_CLASS[result.overallRisk])}>
          {RISK_LABEL[result.overallRisk]}
        </span>
      </div>

      {!result.isReadable && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-700">
          {tr("chatBlurWarn")}
        </p>
      )}

      <div className="space-y-1.5 rounded-lg bg-muted/30 p-3">
        <p className="text-xs font-semibold text-muted-foreground">{tr("chatReadInfo")} ({result.extracted.documentType || tr("chatUnknownDocType")})</p>
        <p className="text-xs text-foreground">{tr("chatReadName")}: {result.extracted.fullName || "—"}</p>
        <p className="text-xs text-foreground">{tr("chatReadDob")}: {result.extracted.dob || "—"}</p>
        <p className="text-xs text-foreground">{tr("chatReadId")}: {result.extracted.idNumber || "—"}</p>
        <p className="text-xs text-foreground">{tr("chatReadAddress")}: {result.extracted.address || "—"}</p>
      </div>

      {(result.fieldMatches.fullName !== "unknown" || result.fieldMatches.dob !== "unknown" || result.fieldMatches.idNumber !== "unknown") && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">{tr("chatCompareInfo")}</p>
          {fields.map((f) => (
            <div key={f.key} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{f.label}</span>
              <span
                className={cx(
                  "font-semibold",
                  result.fieldMatches[f.key] === "match" && "text-emerald-600",
                  result.fieldMatches[f.key] === "mismatch" && "text-destructive",
                  result.fieldMatches[f.key] === "unknown" && "text-muted-foreground",
                )}
              >
                {MATCH_LABEL[result.fieldMatches[f.key]]}
              </span>
            </div>
          ))}
        </div>
      )}

      {result.faceMatchNote && (
        <p className="rounded-lg bg-muted/30 p-2 text-xs text-foreground">
          <span className="font-semibold">{tr("chatFaceMatch")}: </span>
          {result.faceMatchNote}
        </p>
      )}

      {result.fraudSignals.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-destructive">{tr("chatFraudSignals")} ({result.fraudSignals.length})</p>
          {result.fraudSignals.map((signal, index) => (
            <div key={index} className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-2 text-xs">
              <IconAlert width={14} height={14} className="mt-0.5 shrink-0 text-destructive" />
              <span className="text-foreground">{signal.description}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2 text-xs text-emerald-700">
          <IconCheckCircle width={14} height={14} className="shrink-0" />
          <span>{tr("chatNoFraud")}</span>
        </div>
      )}

      <p className="text-xs leading-5 text-foreground">{result.summary}</p>
      <p className="text-[11px] leading-4 text-muted-foreground">
        {tr("chatDisclaimer")}
      </p>
    </div>
  );
}

export function ChatScreen() {
  const { pushToast, language } = usePilegacy();
  const tr = (key: Parameters<typeof t>[1]) => t(language, key);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage(language)]);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ dataUrl: string } | null>(null);
  const [showExpected, setShowExpected] = useState(false);
  const [expected, setExpected] = useState({ fullName: "", dob: "", idNumber: "" });
  const [showVoiceHint, setShowVoiceHint] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleVoiceHintTap = () => {
    setShowVoiceHint(true);
    textareaRef.current?.focus();
  };

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, isVerifying]);

  const addMessage = (message: ChatMessage) => setMessages((current) => [...current, message]);

  const sendText = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;

    const userMessage: ChatMessage = { id: `u-${Date.now()}`, from: "user", kind: "text", text };
    const history = [...messages, userMessage];
    addMessage(userMessage);
    setInput("");
    setIsSending(true);

    const aiId = `a-${Date.now()}`;
    addMessage({ id: aiId, from: "ai", kind: "text", text: "" });

    try {
      const response = await fetch("/api/pilegacy/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          messages: history
            .filter((m): m is Extract<ChatMessage, { kind: "text" }> => m.kind === "text")
            .map((m) => ({ id: m.id, role: m.from === "user" ? "user" : "assistant", parts: [{ type: "text", text: m.text }] })),
        }),
      });
      if (!response.ok || !response.body) throw new Error("request_failed");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((current) => current.map((m) => (m.id === aiId ? { ...m, text: full } : m)));
      }
      if (!full.trim()) {
        // Server should already send a dynamic fallback, but guard here too
        // in case the stream closed with no bytes at all.
        setMessages((current) => current.map((m) => (m.id === aiId ? { ...m, text: localAnswer(text, language) } : m)));
      }
    } catch {
      // True network failure (e.g. offline) — still answer helpfully instead
      // of a generic apology.
      setMessages((current) => current.map((m) => (m.id === aiId ? { ...m, text: localAnswer(text, language) } : m)));
    } finally {
      setIsSending(false);
    }
  };

  const onPickImage = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      pushToast(tr("chatPickImageWarn"), "warning");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      pushToast(tr("chatImageTooLarge"), "warning");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setPendingImage({ dataUrl });
    } catch {
      pushToast(tr("chatCantReadImage"), "warning");
    }
  };

  const cancelPendingImage = () => {
    setPendingImage(null);
    setShowExpected(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submitVerification = async () => {
    if (!pendingImage || isVerifying) return;
    const imageDataUrl = pendingImage.dataUrl;

    addMessage({ id: `ui-${Date.now()}`, from: "user", kind: "image", text: tr("chatCheckImageRequest"), imagePreview: imageDataUrl });
    setPendingImage(null);
    setShowExpected(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsVerifying(true);

    try {
      const response = await fetch("/api/pilegacy/verify-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl, expected }),
      });
      const data = await response.json();
      if (!response.ok || !data?.result) {
        throw new Error(data?.error || "verify_failed");
      }
      addMessage({ id: `v-${Date.now()}`, from: "ai", kind: "verification", result: data.result as DocumentVerificationResult });
    } catch (error) {
      addMessage({
        id: `v-err-${Date.now()}`,
        from: "ai",
        kind: "text",
        text: error instanceof Error && error.message !== "verify_failed" ? error.message : tr("chatCantAnalyze"),
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col bg-background px-4 pb-28 pt-6">
      <header className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <IconSparkle width={22} height={22} />
        </div>
        <div>
          <p className="pl-brand-gold text-sm font-bold">PiLegacy</p>
          <h1 className="pl-title-purple text-xl font-bold">{tr("chatTitle")}</h1>
        </div>
      </header>

      <section className="flex-1 space-y-3" aria-live="polite">
        {messages.map((item) => {
          if (item.kind === "verification") {
            return (
              <div key={item.id} className="flex justify-start">
                <VerificationCard result={item.result} language={language} />
              </div>
            );
          }
          const isUser = item.from === "user";
          return (
            <div key={item.id} className={cx("flex", isUser ? "justify-end" : "justify-start")}>
              <div
                className={cx(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap",
                  isUser ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground",
                )}
              >
                {item.kind === "image" && (
                  <img
                    src={item.imagePreview || "/placeholder.svg"}
                    alt={tr("chatSentImageAlt")}
                    className="mb-2 h-32 w-full rounded-lg object-cover"
                    crossOrigin="anonymous"
                  />
                )}
                {item.text || (!isUser && isSending ? tr("chatComposing") : "")}
              </div>
            </div>
          );
        })}
        {isVerifying && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              <IconSpinner width={16} height={16} className="animate-spin" />
              {tr("chatAnalyzing")}
            </div>
          </div>
        )}
        <div ref={listEndRef} />
      </section>

      {pendingImage && (
        <div className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-3">
          <div className="flex items-start gap-3">
            <img src={pendingImage.dataUrl || "/placeholder.svg"} alt={tr("chatPendingImageAlt")} className="h-20 w-20 shrink-0 rounded-lg object-cover" crossOrigin="anonymous" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-semibold text-foreground">{tr("chatSelectedImage")}</p>
              <p className="text-xs text-muted-foreground">{tr("chatSelectedImageDesc")}</p>
              <button type="button" className="text-xs font-semibold text-primary underline" onClick={() => setShowExpected((v) => !v)}>
                {showExpected ? tr("chatHideCompare") : tr("chatShowCompare")}
              </button>
            </div>
            <button type="button" aria-label={tr("chatCancelImage")} onClick={cancelPendingImage} className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground">
              <IconClose width={18} height={18} />
            </button>
          </div>

          {showExpected && (
            <div className="grid grid-cols-1 gap-2">
              <Field label={tr("chatEnteredFullName")}>
                <TextInput value={expected.fullName} onChange={(e) => setExpected((v) => ({ ...v, fullName: e.target.value }))} />
              </Field>
              <Field label={tr("chatEnteredDob")}>
                <TextInput value={expected.dob} onChange={(e) => setExpected((v) => ({ ...v, dob: e.target.value }))} placeholder="DD/MM/YYYY" />
              </Field>
              <Field label={tr("chatEnteredId")}>
                <TextInput value={expected.idNumber} onChange={(e) => setExpected((v) => ({ ...v, idNumber: e.target.value }))} />
              </Field>
            </div>
          )}

          <Button full onClick={submitVerification} disabled={isVerifying}>
            {isVerifying ? tr("chatChecking") : tr("chatSendForCheck")}
          </Button>
        </div>
      )}

      {showVoiceHint && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-5 text-foreground">
          <IconMic width={16} height={16} className="mt-0.5 shrink-0 text-primary" />
          <p>{tr("chatVoiceHint")}</p>
        </div>
      )}

      <form onSubmit={sendText} className="mt-4 flex items-end gap-2 rounded-2xl border border-border bg-card p-2">
        <label className="sr-only" htmlFor="ai-message">
          {tr("chatInputLabel")}
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => onPickImage(event.target.files)}
        />
        <button
          type="button"
          aria-label={tr("chatAttachImage")}
          onClick={() => fileInputRef.current?.click()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
        >
          <IconCamera width={20} height={20} />
        </button>
        <textarea
          ref={textareaRef}
          id="ai-message"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={1}
          placeholder={tr("chatPlaceholder")}
          className="min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-foreground outline-none"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button
          type="button"
          aria-label="Dùng micro bàn phím điện thoại để nhập giọng nói"
          onClick={handleVoiceHintTap}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
        >
          <IconMic width={20} height={20} />
        </button>
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label="Gửi câu hỏi"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
        >
          <IconSend width={18} height={18} />
        </button>
      </form>
    </main>
  );
}
