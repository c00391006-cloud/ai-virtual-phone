import { NextRequest, NextResponse } from "next/server";

import baseManifest from "../../public/manifest.json";
import { readPwaDisplayPreference } from "@/lib/pwa-display-mode";

export const runtime = "nodejs";

// Never serve `minimal-ui`: Android browsers (Edge in particular) draw a title bar
// for it with the app name, the site URL and a "⋮" menu above the page.
// The default manifest is immersive fullscreen in every browser. The "显示系统状态栏"
// setting stores a cookie that switches to `standalone`, which keeps the system
// status bar but still has no browser title bar.
// Browsers read this at install time, so installed apps need a (re)install.
export function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") || "";
  const isEdge = /Edg/i.test(ua);
  const preference = readPwaDisplayPreference(request.headers.get("cookie") || "");

  const manifest = preference === "fullscreen"
    ? {
        ...baseManifest,
        display: "fullscreen",
        display_override: ["fullscreen", "standalone"],
      }
    : preference === "standalone"
      ? {
          ...baseManifest,
          display: "standalone",
          display_override: ["standalone"],
          // Edge paints the status-bar area with theme_color; keep it light, not black.
          ...(isEdge ? { theme_color: "#f8f7f2" } : {}),
        }
      : baseManifest;

  return new NextResponse(JSON.stringify(manifest), {
    headers: {
      "content-type": "application/manifest+json; charset=utf-8",
      "vary": "user-agent, cookie",
      "cache-control": "no-store",
    },
  });
}
