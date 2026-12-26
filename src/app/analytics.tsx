"use client";
import { Analytics, type BeforeSend } from "@vercel/analytics/next";

const cleanUrl: BeforeSend = (event) => {
  const url = new URL(event.url, window.location.origin);
  url.search = "";
  url.hash = "";
  if (url.pathname.startsWith("/repository/")) url.pathname = "/repository";
  return { ...event, url: url.href };
};

export function SiteAnalytics() {
  return <Analytics beforeSend={cleanUrl} />;
}
