"use client";

import { useEffect } from "react";

function detectDeviceType(): "Mobile" | "Tablet" | "Desktop" {
  const width = window.innerWidth;
  if (width < 768) return "Mobile";
  if (width < 1024) return "Tablet";
  return "Desktop";
}

function detectBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  if (/Firefox\//i.test(ua)) return "Firefox";
  return "Other";
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem("uc_visitor_session");
    if (existing) return existing;
    const generated = `uc_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 9)}`;
    window.sessionStorage.setItem("uc_visitor_session", generated);
    return generated;
  } catch {
    return `uc_${Date.now().toString(36)}`;
  }
}

export function VisitorTracker({ path = "/" }: { path?: string }) {
  useEffect(() => {
    const dedupeKey = `uc_logged_${path}`;
    try {
      if (window.sessionStorage.getItem(dedupeKey)) return;
      window.sessionStorage.setItem(dedupeKey, "1");
    } catch {
      // ignore storage errors
    }

    const payload = {
      sessionId: getOrCreateSessionId(),
      path,
      deviceType: detectDeviceType(),
      browser: detectBrowser(navigator.userAgent || ""),
      referrer: document.referrer || "Direct",
      screenSize: `${window.innerWidth}x${window.innerHeight}`,
    };

    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {
      // silent analytics failure
    });
  }, [path]);

  return null;
}
