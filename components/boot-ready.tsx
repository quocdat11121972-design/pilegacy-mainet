"use client";

import { useEffect } from "react";

export function BootReady() {
  useEffect(() => {
    document.documentElement.setAttribute("data-pilegacy-ready", "1");
    const fallback = document.getElementById("pilegacy-fallback");
    if (fallback) fallback.remove();
  }, []);

  return null;
}
