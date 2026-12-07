import type React from "react";
import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import { BootReady } from "@/components/boot-ready";
import ErrorMonitor from "@/components/pilegacy/error-monitor";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "Made with App Studio",
  description: "PiLegacy",
    generator: 'v0.app'
};

export const viewport: Viewport = {
  themeColor: "#2f3a63",
  userScalable: true,
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`bg-background ${beVietnam.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                function showError(title, details) {
                  var panel = document.getElementById("pilegacy-runtime-error");
                  if (!panel) {
                    panel = document.createElement("div");
                    panel.id = "pilegacy-runtime-error";
                    panel.style.cssText = "display:block!important;visibility:visible!important;opacity:1!important;color:#fecaca;padding:20px;background:#000;font-family:monospace;font-size:14px;z-index:2147483647;position:fixed;inset:0;overflow:auto;pointer-events:auto";
                    document.documentElement.appendChild(panel);
                  }
                  panel.style.display = "block";
                  panel.replaceChildren();
                  var heading = document.createElement("h3");
                  heading.textContent = title;
                  var text = document.createElement("pre");
                  text.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere";
                  text.textContent = details;
                  panel.append(heading, text);
                }
                window.onerror = function (msg, url, line, column, error) {
                  showError("PiLegacy error", String((error && error.stack) || msg) + "\\nLine: " + line + ", column: " + column + "\\nFile: " + url);
                  return true;
                };
                window.addEventListener("error", function (event) {
                  showError("PiLegacy resource error", String(event.message || event.error || "Unknown error"));
                }, true);
                window.addEventListener("unhandledrejection", function (event) {
                  showError("PiLegacy error", String(event.reason && (event.reason.stack || event.reason.message) || event.reason));
                });
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans">
        <ErrorMonitor>
          <BootReady />
          <AppWrapper>{children}</AppWrapper>
        </ErrorMonitor>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                // Built with plain DOM calls and appended outside React's tree,
                // so it can never conflict with hydration.
                setTimeout(function () {
                  if (document.documentElement.getAttribute("data-pilegacy-ready") === "1") return;
                  if (document.getElementById("pilegacy-fallback")) return;
                  var box = document.createElement("div");
                  box.id = "pilegacy-fallback";
                  box.style.cssText = "position:fixed;inset:0;z-index:2147483645;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#2f3a63;color:#fff;font-family:system-ui,-apple-system,sans-serif";
                  var h = document.createElement("h1");
                  h.style.cssText = "font-size:22px;font-weight:700;margin:0";
                  h.textContent = "PiLegacy - Di chúc & Tài sản số";
                  var p = document.createElement("p");
                  p.style.cssText = "font-size:14px;line-height:1.6;opacity:.85;margin:0;max-width:320px";
                  p.textContent = "Ứng dụng đang tải chậm. Bạn có thể chờ thêm hoặc tải lại trang.";
                  var enter = document.createElement("button");
                  enter.type = "button";
                  enter.textContent = "Vào App";
                  enter.style.cssText = "padding:12px 24px;border-radius:12px;border:none;background:#fff;color:#2f3a63;font-size:15px;font-weight:600";
                  enter.onclick = function () { box.remove(); };
                  var reload = document.createElement("button");
                  reload.type = "button";
                  reload.textContent = "Tải lại trang";
                  reload.style.cssText = "padding:10px 20px;border-radius:12px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;font-size:14px;font-weight:500";
                  reload.onclick = function () { window.location.reload(); };
                  box.appendChild(h);
                  box.appendChild(p);
                  box.appendChild(enter);
                  box.appendChild(reload);
                  document.body.appendChild(box);
                }, 2500);
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}
