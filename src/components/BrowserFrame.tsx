import React, { useState, useEffect, useRef } from "react";
import { TabState } from "../types";
import { extractCleanUrl } from "../utils/urlHelper";

interface BrowserFrameProps {
  tab: TabState;
  onRefresh: () => void;
  onInternalNavigate?: (url: string) => void;
  onTitleChange?: (title: string) => void;
  isResizingSplit?: boolean;
}

export default function BrowserFrame({ tab, onRefresh, onInternalNavigate, onTitleChange, isResizingSplit = false }: BrowserFrameProps) {
  const [iframeLoading, setIframeLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setIframeLoading(true);
  }, [tab.currentIframeUrl]);

  useEffect(() => {
    try {
      if (tab.url && /^https?:\/\//i.test(tab.url)) {
        const u = new URL(tab.url);
        const w = window as Window & { __ABOARD_TAB_ORIGINS__?: Record<string, string> };
        if (!w.__ABOARD_TAB_ORIGINS__) w.__ABOARD_TAB_ORIGINS__ = {};
        w.__ABOARD_TAB_ORIGINS__[`iframe-element-${tab.id}`] = u.origin;
      }
    } catch {
      // ignore
    }
  }, [tab.id, tab.url]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (iframeLoading) {
      setShowProgressBar(true);
      setProgress(10);
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            if (interval) clearInterval(interval);
            return 90;
          }
          const remaining = 90 - prev;
          const increment = Math.max(1, Math.floor(remaining * 0.15));
          return prev + increment;
        });
      }, 150);
    } else {
      setProgress(100);
      const timeout = setTimeout(() => {
        setShowProgressBar(false);
      }, 400);
      return () => clearTimeout(timeout);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [iframeLoading]);

  const handleLoad = () => {
    setIframeLoading(false);

    try {
      if (iframeRef.current && iframeRef.current.contentWindow) {
        const cw = iframeRef.current.contentWindow as Window & { __ABOARD_VIRTUAL_URL__?: string };
        const href = cw.location.href;
        let isLocalUnproxiedPath = false;
        try {
          if (href && href !== "about:blank" && !href.startsWith("about:")) {
            const parsedHref = new URL(href);
            isLocalUnproxiedPath =
              parsedHref.origin === window.location.origin &&
              !parsedHref.searchParams.get("url");
          }
        } catch {
          // ignore
        }

        if (!isLocalUnproxiedPath) {
          const docTitle = iframeRef.current.contentDocument?.title?.trim();
          if (
            docTitle &&
            docTitle !== "New Tab" &&
            docTitle !== "about:blank" &&
            !/^https?:\/\//i.test(docTitle) &&
            onTitleChange
          ) {
            onTitleChange(docTitle);
          }
        }

        const virtualUrl = cw.__ABOARD_VIRTUAL_URL__;
        let actualUrl = "";
        if (virtualUrl && /^https?:\/\//i.test(virtualUrl)) {
          actualUrl = virtualUrl;
        } else {
          if (!href || href === "about:blank" || href.startsWith("about:") || href.startsWith("chrome://")) {
            return;
          }
          const urlObj = new URL(href);
          const paramUrl = urlObj.searchParams.get("url");
          if (paramUrl) {
            actualUrl = paramUrl;
          } else if (urlObj.origin !== window.location.origin && !urlObj.hostname.endsWith(".workers.dev")) {
            actualUrl = href;
          } else {
            return;
          }
        }

        if (actualUrl && actualUrl !== "about:blank" && !actualUrl.startsWith("about:") && !actualUrl.startsWith("chrome://") && onInternalNavigate) {
          const cleaned = extractCleanUrl(actualUrl);
          if (cleaned && cleaned !== tab.url && cleaned !== "about:blank" && !cleaned.startsWith("about:")) {
            onInternalNavigate(cleaned);
          }
        }
      }
    } catch (error) {
      // Cross-origin等の安全上の制約時はブラウザ標準のセキュリティガードに従う
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0c0d] relative" id={`browser-frame-${tab.id}`}>
      
      {/* メインのiframe表示領域 */}
      <div className="flex-1 bg-white relative">
        {/* 本物のブラウザ風上部進捗バー */}
        {showProgressBar && (
          <div 
            className="absolute top-0 left-0 right-0 h-[3px] bg-transparent z-30 pointer-events-none transition-opacity duration-300"
            style={{ opacity: progress === 100 ? 0 : 1 }}
            id={`progress-bar-container-${tab.id}`}
          >
            <div 
              className="h-full bg-gradient-to-r from-[#0060df] via-[#00ddff] to-[#00f0ff] transition-all duration-300 ease-out"
              style={{ width: `${progress}%`, boxShadow: "0 0 8px rgba(0, 221, 255, 0.7)" }}
              id={`progress-bar-fill-${tab.id}`}
            />
          </div>
        )}

        <iframe
          ref={iframeRef}
          src={tab.currentIframeUrl || undefined}
          onLoad={handleLoad}
          className={`w-full h-full border-none bg-white ${isResizingSplit ? "pointer-events-none" : ""}`}
          sandbox="allow-same-origin allow-scripts allow-forms allow-downloads allow-modals allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-orientation-lock allow-presentation"
          allow="autoplay; fullscreen; gamepad; pointer-lock; focus-without-user-activation *; accelerometer; gyroscope; magnetometer; clipboard-write; web-share; camera; microphone"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          title={tab.title}
          id={`iframe-element-${tab.id}`}
        />
      </div>

    </div>
  );
}
