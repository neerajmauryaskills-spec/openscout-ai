"use client";
import { Analytics, type BeforeSend } from "@vercel/analytics/next";

import { useEffect } from "react";
import { recordAction } from "./signals";

const cleanUrl: BeforeSend = (event) => {
  const url = new URL(event.url, window.location.origin);
  url.search = "";
  url.hash = "";
  if (url.pathname.startsWith("/repository/")) url.pathname = "/repository";
  return { ...event, url: url.href };
};

export function SiteAnalytics() {
  useEffect(()=>{
    const visit=()=>{
      try {
        const day=new Date().toISOString().slice(0,10);
        const last=localStorage.getItem("openscout.visitDay");
        if(last===day) return;
        localStorage.setItem("openscout.visitDay",day);
        if(last && last<day) recordAction("return");
      } catch { /* Private browsing may disable storage. */ }
    };
    function follow(event: MouseEvent){
      const link=event.target instanceof Element && event.target.closest("a");
      if(link && link.hostname==="github.com" && (event.button===0 || event.button===1)) recordAction("github");
    }
    visit();
    document.addEventListener("click",follow,true);
    document.addEventListener("auxclick",follow,true);
    return ()=>{
      document.removeEventListener("click",follow,true);
      document.removeEventListener("auxclick",follow,true);
    };
  },[]);
  return <Analytics beforeSend={cleanUrl} />;
}
