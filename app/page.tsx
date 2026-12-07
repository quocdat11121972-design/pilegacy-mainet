"use client";

import { PilegacyApp } from "@/components/pilegacy/pilegacy-app";
import ErrorMonitor from "@/components/pilegacy/error-monitor";

export default function HomePage() {
  return (
    <ErrorMonitor>
      <PilegacyApp />
    </ErrorMonitor>
  );
}
