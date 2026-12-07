"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { getTranslation, type Language } from "@/lib/pilegacy/i18n";

type Props = { children: ReactNode; language?: Language };
type State = { error: Error | null };

export default class ErrorMonitor extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[v0] PiLegacy error", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const language = this.props.language ?? "vi";
    return (
      <main style={{ minHeight: "100vh", background: "#000", color: "#ff4d4f", padding: 24, fontFamily: "monospace" }}>
        <h1>{getTranslation(language, "appError")}</h1>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{this.state.error.stack || this.state.error.message}</pre>
        <button type="button" onClick={() => window.location.reload()} style={{ marginTop: 16, padding: "12px 16px" }}>
          {getTranslation(language, "reloadApp")}
        </button>
      </main>
    );
  }
}
