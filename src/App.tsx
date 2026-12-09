import React, { useState, useEffect, useCallback, useRef } from "react";
import { TabState, AppSettings, FavoriteItem } from "./types";
import BrowserTabs from "./components/BrowserTabs";
import BrowserToolbar from "./components/BrowserToolbar";
import BrowserNewTab from "./components/BrowserNewTab";
import BrowserFrame from "./components/BrowserFrame";
import ExportPanel from "./components/ExportPanel";
import SettingsPanel from "./components/SettingsPanel";
import { Loader2, ChevronDown, ArrowLeftRight, X, Plus, Home, Search, Sparkles, Youtube, Globe } from "lucide-react";
import { isYoutubeUrl } from "./utils/youtube";
import YouTubePlayerView from "./components/YouTubePlayerView";
import { DEFAULT_FAVORITES } from "./utils/favorites";
import { extractCleanUrl, buildSearchUrl, COMMON_SITES, deriveTitleFromUrl } from "./utils/urlHelper";

const DEFAULT_WORKER_PROXY_URL = "https://shrill-union-5557.mozunbu0123.workers.dev";

function isLocalBackendHost(): boolean {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".run.app");
}

if (typeof window !== "undefined") {
  (window as Window & { __ABOARD_HOST__?: boolean }).__ABOARD_HOST__ = true;
}

export default function App() {
  const [tabs, setTabs] = useState<TabState[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("");
  const [showProgress, setShowProgress] = useState(false);
  const [progress, setProgress] = useState(0);

  // Google Chrome風 画面2分割（Split View）状態
  const [isSplitMode, setIsSplitMode] = useState(false);
  const [leftTabId, setLeftTabId] = useState<string>("");
  const [rightTabId, setRightTabId] = useState<string>("");
  const [activePane, setActivePane] = useState<"left" | "right">("left");
  const [splitRatio, setSplitRatio] = useState<number>(50);
  const [isResizingSplit, setIsResizingSplit] = useState(false);
  const [openPickerPane, setOpenPickerPane] = useState<"left" | "right" | null>(null);
  const [pickerUrlInput, setPickerUrlInput] = useState<string>("");
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const pickerMenuRef = useRef<HTMLDivElement>(null);

  // お気に入り (Favorites) の永続状態 (初期状態は一切登録なしの空)
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    // 旧キーの完全破棄
    localStorage.removeItem("browser-favorites");
    const saved = localStorage.getItem("aboard-favorites-v3");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // ignore
      }
    }
    // 旧キーからのマイグレーションで初期デフォルト(fav-google等)があれば破棄する
    const oldSaved = localStorage.getItem("aboard-favorites");
    if (oldSaved && (oldSaved.includes("fav-google") || oldSaved.includes("Google") || oldSaved.includes("fav-youtube"))) {
      localStorage.removeItem("aboard-favorites");
      return [];
    }
    return DEFAULT_FAVORITES; // []
  });

  useEffect(() => {
    localStorage.setItem("aboard-favorites-v3", JSON.stringify(favorites));
  }, [favorites]);

  const handleAddFavorite = (title: string, url: string) => {
    if (!url) return;
    const newFav: FavoriteItem = {
      id: "fav-" + Math.random().toString(36).substr(2, 9),
      title: title || url,
      url,
      createdAt: Date.now(),
    };
    setFavorites((prev) => [newFav, ...prev.filter((f) => f.url.toLowerCase() !== url.toLowerCase())]);
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const handleToggleFavorite = (title: string, url: string) => {
    if (!url) return;
    const existing = favorites.find((f) => f.url.toLowerCase() === url.toLowerCase());
    if (existing) {
      handleRemoveFavorite(existing.id);
    } else {
      handleAddFavorite(title, url);
    }
  };

  const handleResetFavorites = () => {
    setFavorites(DEFAULT_FAVORITES);
  };

  // カスタマイズ設定
  const [settings, setSettings] = useState<AppSettings>(() => {
    const defaultProxy = isLocalBackendHost() ? "" : DEFAULT_WORKER_PROXY_URL;
    const saved = localStorage.getItem("browser-settings-v2") || localStorage.getItem("browser-settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          tabLayout: parsed.tabLayout || "horizontal",
          theme: parsed.theme || "classic",
          lang: parsed.lang || "ja",
          browserDesign: parsed.browserDesign === "chrome" ? "chrome" : "firefox",
          showBookmarksBar: parsed.showBookmarksBar !== false,
          customProxyUrl: parsed.customProxyUrl || defaultProxy,
          searchEngine: parsed.searchEngine === "yahoo" ? "yahoo" : "google",
        };
      } catch (e) {
        // ignore
      }
    }
    return {
      tabLayout: "horizontal",
      theme: "classic",
      lang: "ja",
      browserDesign: "firefox",
      showBookmarksBar: true,
      customProxyUrl: defaultProxy,
      searchEngine: "google",
    };
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("browser-settings-v2", JSON.stringify(settings));
  }, [settings]);

  // 初期タブの作成
  useEffect(() => {
    if (tabs.length === 0) {
      const initialId = "tab-" + Math.random().toString(36).substr(2, 9);
      const initialTab: TabState = {
        id: initialId,
        title: settings.lang === "ja" ? "新しいタブ" : "New Tab",
        url: "",
        currentIframeUrl: "",
        history: ["home"],
        historyIndex: 0,
        viewMode: "home",
        isLoading: false,
        useProxy: false,
      };
      setTabs([initialTab]);
      setActiveTabId(initialId);
    }
  }, []);

  const activeTab = tabs.find((t) => t.id === activeTabId);

  // 拡張機能連携パネルを開く
  const handleOpenExport = () => {
    if (!activeTab) return;

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTabId) return t;
        const histUpdate = pushToHistory(t, "export");
        return {
          ...t,
          title: "Workers連携 & コード出力",
          url: "chrome://workers-integration",
          currentIframeUrl: "",
          viewMode: "export",
          ...histUpdate,
        };
      })
    );
  };

  // Pキー長押し（2秒）検出
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    let startTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true")
      ) {
        return;
      }

      if (e.key && e.key.toLowerCase() === "p") {
        if (e.repeat) return;

        startTime = Date.now();
        setShowProgress(true);
        setProgress(0);

        intervalId = setInterval(() => {
          const elapsed = Date.now() - startTime;
          const percent = Math.min((elapsed / 2000) * 100, 100);
          setProgress(percent);

          if (elapsed >= 2000) {
            if (intervalId) clearInterval(intervalId);
            intervalId = null;
            setShowProgress(false);
            setProgress(0);
            handleOpenExport();
          }
        }, 50);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key && e.key.toLowerCase() === "p") {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
        setShowProgress(false);
        setProgress(0);
      }
    };

    const handleBlur = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      setShowProgress(false);
      setProgress(0);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeTabId, tabs, activeTab]);

  // ペイン外のクリックでピッカーを閉じる
  useEffect(() => {
    if (!openPickerPane) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerMenuRef.current && !pickerMenuRef.current.contains(e.target as Node)) {
        setOpenPickerPane(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openPickerPane]);

  // 2分割スプリッターのドラッグリサイズ
  useEffect(() => {
    if (!isResizingSplit) return;
    const handlePointerMove = (e: PointerEvent) => {
      if (!contentContainerRef.current) return;
      const rect = contentContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.min(75, Math.max(25, pct)));
    };
    const handlePointerUp = () => {
      setIsResizingSplit(false);
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isResizingSplit]);

  // iframeからのメッセージ（内部遷移・リダイレクトURL同期）を受け取るリスナー
  useEffect(() => {
    const findSourceTabId = (source: MessageEventSource | null): string | null => {
      if (!source) return null;
      let win: Window | null = source as Window;
      for (let depth = 0; depth < 8 && win; depth++) {
        for (const t of tabs) {
          const iframeEl = document.getElementById(`iframe-element-${t.id}`) as HTMLIFrameElement | null;
          if (iframeEl && iframeEl.contentWindow === win) {
            return t.id;
          }
        }
        try {
          if (!win.parent || win.parent === win || win.parent === window) break;
          win = win.parent;
        } catch {
          break;
        }
      }
      return null;
    };

    const handleMessage = (e: MessageEvent) => {
      if (!e.data || !activeTabId) return;
      const targetTabId = findSourceTabId(e.source) || activeTabId;
      if (e.data.type === "IFRAME_NAVIGATE") {
        const targetUrl = e.data.url;
        if (targetUrl) {
          if (isSplitMode) {
            if (targetTabId === leftTabId) {
              setActivePane("left");
              setActiveTabId(leftTabId);
            } else if (targetTabId === rightTabId) {
              setActivePane("right");
              setActiveTabId(rightTabId);
            }
          }
          handleInternalNavigate(targetTabId, targetUrl);
        }
      } else if (e.data.type === "IFRAME_URL_SYNC") {
        const syncedUrl = e.data.url;
        if (syncedUrl && syncedUrl !== "about:blank" && !syncedUrl.startsWith("about:")) {
          const cleanUrl = extractCleanUrl(syncedUrl);
          if (cleanUrl) {
            setTabs((prev) =>
              prev.map((t) => {
                if (t.id !== targetTabId) return t;
                if (t.url === cleanUrl) return t;
                const title = deriveTitleFromUrl(cleanUrl);
                return {
                  ...t,
                  url: cleanUrl,
                  title,
                };
              })
            );
          }
        }
      } else if (e.data.type === "ABOARD_RESOLVE_RELATIVE" && typeof e.data.path === "string") {
        const sourceTab = tabs.find((t) => t.id === targetTabId);
        if (sourceTab && sourceTab.url) {
          try {
            const intended = new URL(e.data.path, new URL(sourceTab.url).origin).toString();
            const cleanUrl = extractCleanUrl(intended);
            if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
              if (cleanUrl === sourceTab.url) {
                const reloaded = resolveIframeUrl(cleanUrl);
                setTabs((prev) =>
                  prev.map((t) => (t.id === targetTabId ? { ...t, currentIframeUrl: "" } : t))
                );
                setTimeout(() => {
                  setTabs((prev) =>
                    prev.map((t) => (t.id === targetTabId ? { ...t, currentIframeUrl: reloaded } : t))
                  );
                }, 20);
              } else {
                handleInternalNavigate(targetTabId, cleanUrl);
              }
            }
          } catch {
            // ignore invalid path
          }
        }
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [activeTabId, tabs, isSplitMode, leftTabId, rightTabId, settings.customProxyUrl]);

  const createFreshHomeTab = (): TabState => ({
    id: "tab-" + Math.random().toString(36).substr(2, 9),
    title: settings.lang === "ja" ? "新しいタブ" : "New Tab",
    url: "",
    currentIframeUrl: "",
    history: ["home"],
    historyIndex: 0,
    viewMode: "home",
    isLoading: false,
    useProxy: false,
  });

  // 新規タブの追加
  const handleAddTab = () => {
    const newTab = createFreshHomeTab();
    setTabs((prev) => [...prev, newTab]);
    if (isSplitMode) {
      if (activePane === "left") {
        setLeftTabId(newTab.id);
      } else {
        setRightTabId(newTab.id);
      }
    }
    setActiveTabId(newTab.id);
  };

  // タブのクローズ
  const handleCloseTab = (idToClose: string, e: React.MouseEvent) => {
    e.stopPropagation();

    setTabs((prev) => {
      if (prev.length <= 1) return prev;

      const index = prev.findIndex((t) => t.id === idToClose);
      if (index === -1) return prev;

      const newTabs = prev.filter((t) => t.id !== idToClose);
      const nextFallbackId = newTabs[index === 0 ? 0 : index - 1].id;

      if (isSplitMode) {
        if (newTabs.length < 2) {
          setIsSplitMode(false);
          setActiveTabId(newTabs[0].id);
        } else {
          if (leftTabId === idToClose) {
            const alt = newTabs.find((t) => t.id !== rightTabId)?.id || nextFallbackId;
            setLeftTabId(alt);
            if (activePane === "left") setActiveTabId(alt);
          }
          if (rightTabId === idToClose) {
            const alt = newTabs.find((t) => t.id !== leftTabId)?.id || nextFallbackId;
            setRightTabId(alt);
            if (activePane === "right") setActiveTabId(alt);
          }
        }
      } else if (activeTabId === idToClose) {
        setActiveTabId(nextFallbackId);
      }

      return newTabs;
    });
  };

  // ペインへタブを割り当てる（反対側と同じなら入れ替え）
  const assignTabToPane = (pane: "left" | "right", tabId: string) => {
    if (pane === "left") {
      if (tabId === rightTabId) {
        setRightTabId(leftTabId);
      }
      setLeftTabId(tabId);
      setActivePane("left");
    } else {
      if (tabId === leftTabId) {
        setLeftTabId(rightTabId);
      }
      setRightTabId(tabId);
      setActivePane("right");
    }
    setActiveTabId(tabId);
    setOpenPickerPane(null);
  };

  // タブ選択
  const handleSelectTab = (id: string) => {
    if (isSplitMode) {
      if (id === leftTabId) {
        setActivePane("left");
        setActiveTabId(id);
      } else if (id === rightTabId) {
        setActivePane("right");
        setActiveTabId(id);
      } else {
        assignTabToPane(activePane, id);
      }
      return;
    }
    setActiveTabId(id);
  };

  // 2分割のON/OFF切り替え
  const handleToggleSplitMode = () => {
    setOpenPickerPane(null);
    if (isSplitMode) {
      setIsSplitMode(false);
      return;
    }

    const currentLeft = activeTabId || tabs[0]?.id || "";
    const existingOther = tabs.find((t) => t.id !== currentLeft);
    if (existingOther) {
      setLeftTabId(currentLeft);
      setRightTabId(existingOther.id);
      setActivePane("left");
      setActiveTabId(currentLeft);
      setIsSplitMode(true);
    } else {
      const freshRight = createFreshHomeTab();
      setTabs((prev) => [...prev, freshRight]);
      setLeftTabId(currentLeft);
      setRightTabId(freshRight.id);
      setActivePane("right");
      setActiveTabId(freshRight.id);
      setIsSplitMode(true);
      setOpenPickerPane("right");
    }
  };

  const handleSwapSplitPanes = () => {
    const prevLeft = leftTabId;
    const prevRight = rightTabId;
    setLeftTabId(prevRight);
    setRightTabId(prevLeft);
    setActiveTabId(activePane === "left" ? prevRight : prevLeft);
  };

  const handleCloseSplitPane = (paneToClose: "left" | "right") => {
    const keepId = paneToClose === "left" ? rightTabId : leftTabId;
    setIsSplitMode(false);
    setOpenPickerPane(null);
    if (keepId) {
      setActiveTabId(keepId);
    }
  };

  const focusPane = (pane: "left" | "right") => {
    if (!isSplitMode) return;
    setActivePane(pane);
    const id = pane === "left" ? leftTabId : rightTabId;
    if (id) setActiveTabId(id);
  };

  // 履歴更新のヘルパー
  const pushToHistory = (tab: TabState, stateStr: string) => {
    const newHistory = tab.history.slice(0, tab.historyIndex + 1);
    if (newHistory[newHistory.length - 1] !== stateStr) {
      newHistory.push(stateStr);
    }
    return {
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  };

  // YouTubeの動画IDを抽出し、iframeで再生可能な埋め込みURLに変換するヘルパー
  const getYoutubeEmbedUrl = (urlStr: string): string | null => {
    try {
      const cleanUrl = extractCleanUrl(urlStr);

      // 簡易的な文字列マッチングもカバー
      const match = cleanUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}?enablejsapi=1`;
      }

      const urlObj = new URL(cleanUrl.startsWith("http") ? cleanUrl : `https://${cleanUrl}`);
      if (urlObj.hostname === "youtu.be") {
        const videoId = urlObj.pathname.slice(1);
        if (videoId) return `https://www.youtube.com/embed/${videoId}?enablejsapi=1`;
      }
      if (urlObj.hostname.includes("youtube.com")) {
        if (urlObj.pathname === "/watch") {
          const videoId = urlObj.searchParams.get("v");
          if (videoId) return `https://www.youtube.com/embed/${videoId}?enablejsapi=1`;
        }
        const parts = urlObj.pathname.split("/");
        if (parts[1] === "shorts" && parts[2]) {
          return `https://www.youtube.com/embed/${parts[2]}?enablejsapi=1`;
        }
        if (parts[1] === "live" && parts[2]) {
          return `https://www.youtube.com/embed/${parts[2]}?enablejsapi=1`;
        }
        if (parts[1] === "embed" && parts[2]) {
          return `https://www.youtube.com/embed/${parts[2]}?enablejsapi=1`;
        }
      }
    } catch (error) {
      // パース失敗時は何もしない
    }
    return null;
  };

  // iframe URL解決ロジック（ダイレクト接続）
  const resolveIframeUrl = (url: string) => {
    if (!url || url === "about:blank" || url.startsWith("about:") || url.startsWith("chrome://")) return "";
    
    // GoogleリダイレクトURLがあれば目的地の正規URLを展開
    const cleanUrl = extractCleanUrl(url);
    if (!cleanUrl || cleanUrl === "about:blank" || cleanUrl.startsWith("about:") || cleanUrl.startsWith("chrome://")) return "";

    // 1. YouTubeリンクを検知した場合は、自動的にYouTube埋め込み用プレイヤーに変換
    const youtubeEmbed = getYoutubeEmbedUrl(cleanUrl);
    if (youtubeEmbed) {
      return youtubeEmbed;
    }

    // 2. カスタムWorkerプロキシが設定されている場合は優先使用
    if (settings.customProxyUrl && settings.customProxyUrl.trim()) {
      const baseUrl = settings.customProxyUrl.trim().replace(/\/+$/, "");
      return `${baseUrl}/proxy?url=${encodeURIComponent(cleanUrl)}`;
    }

    // 3. GitHub Pages 等の静的ホスティング環境では組み込みの Cloudflare Workers プロキシを使用
    if (!isLocalBackendHost()) {
      return `${DEFAULT_WORKER_PROXY_URL}/proxy?url=${encodeURIComponent(cleanUrl)}`;
    }

    // 4. 内蔵リバースプロキシ (/api/proxy) を経由して X-Frame-Options / CSP 制限を解除
    // これにより DuckDuckGo, Bing, Yahoo, Google, Wikipedia等のあらゆる検索エンジンとWebサイトが
    // 白画面化や接続拒否、外部強制転送を起こすことなくiframe内で正常に表示されます
    return `/api/proxy?url=${encodeURIComponent(cleanUrl)}`;
  };

  useEffect(() => {
    (window as Window & { __ABOARD_RESOLVE_PROXY__?: (url: string) => string }).__ABOARD_RESOLVE_PROXY__ =
      resolveIframeUrl;
  }, [settings.customProxyUrl]);

  // 指定タブでのWebサイトへのナビゲーション・検索
  const handleNavigateForTab = (tabId: string, input: string) => {
    if (!tabId) return;

    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    let targetUrl = extractCleanUrl(trimmedInput);

    const lowerKey = targetUrl.toLowerCase();
    if (COMMON_SITES[lowerKey]) {
      targetUrl = COMMON_SITES[lowerKey];
    }

    const isUrl = /^https?:\/\//i.test(targetUrl) || (targetUrl.includes(".") && !targetUrl.includes(" "));

    if (!isUrl) {
      targetUrl = buildSearchUrl(targetUrl, settings.searchEngine || "google", settings.lang);
    } else if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `https://${targetUrl}`;
    }

    const title = !isUrl ? deriveTitleFromUrl(targetUrl) || trimmedInput : deriveTitleFromUrl(targetUrl);

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;

        const histUpdate = pushToHistory(t, targetUrl);
        const resolved = resolveIframeUrl(targetUrl);

        return {
          ...t,
          title,
          url: targetUrl,
          currentIframeUrl: resolved,
          viewMode: "browser",
          useProxy: false,
          ...histUpdate,
        };
      })
    );

    if (isSplitMode) {
      if (tabId === leftTabId) {
        setActivePane("left");
        setActiveTabId(tabId);
      } else if (tabId === rightTabId) {
        setActivePane("right");
        setActiveTabId(tabId);
      }
    }
  };

  // アクティブタブへのナビゲーション・検索
  const handleNavigate = (input: string) => {
    if (!activeTab) return;
    handleNavigateForTab(activeTab.id, input);
  };

  // 戻る・進むナビゲーション
  const handleNavigateHistory = (direction: number) => {
    if (!activeTab) return;

    const targetIndex = activeTab.historyIndex + direction;
    if (targetIndex >= 0 && targetIndex < activeTab.history.length) {
      const historyState = activeTab.history[targetIndex];
      
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== activeTabId) return t;

          let viewMode: TabState["viewMode"] = "home";
          let url = "";
          let currentIframeUrl = "";
          let title = t.title;

          if (historyState === "home") {
            viewMode = "home";
            url = "";
            currentIframeUrl = "";
            title = settings.lang === "ja" ? "新しいタブ" : "New Tab";
          } else if (historyState === "export") {
            viewMode = "export";
            url = "chrome://workers-integration";
            currentIframeUrl = "";
            title = "Workers連携 & コード出力";
          } else {
            viewMode = "browser";
            url = historyState;
            currentIframeUrl = resolveIframeUrl(historyState);
            title = deriveTitleFromUrl(historyState);
          }

          return {
            ...t,
            viewMode,
            url,
            currentIframeUrl,
            title,
            historyIndex: targetIndex,
            useProxy: false,
          };
        })
      );
    }
  };

  // タブタイトルの動的更新（YouTube動画タイトルや実ページの<title>を反映）
  const handleUpdateTabTitle = useCallback((tabId: string, newTitle: string) => {
    const trimmed = (newTitle || "").trim();
    if (!trimmed) return;
    setTabs((prev) => {
      const target = prev.find((t) => t.id === tabId);
      if (!target || target.title === trimmed) return prev;
      return prev.map((t) => (t.id === tabId ? { ...t, title: trimmed } : t));
    });
  }, []);

  // iframe内の内部遷移を検知して履歴・URL情報を更新する
  const handleInternalNavigate = (tabId: string, actualUrl: string) => {
    if (!actualUrl || actualUrl === "about:blank" || actualUrl.startsWith("about:") || actualUrl.startsWith("chrome://")) return;
    const cleanUrl = extractCleanUrl(actualUrl);
    if (!cleanUrl || cleanUrl === "about:blank" || cleanUrl.startsWith("about:") || cleanUrl.startsWith("chrome://")) return;

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;
        if (t.url === cleanUrl) return t;

        const histUpdate = pushToHistory(t, cleanUrl);
        const resolved = resolveIframeUrl(cleanUrl);
        const title = deriveTitleFromUrl(cleanUrl);

        return {
          ...t,
          title,
          url: cleanUrl,
          currentIframeUrl: resolved,
          useProxy: false,
          ...histUpdate,
        };
      })
    );
  };

  // リフレッシュ
  const handleRefresh = () => {
    if (!activeTab || activeTab.viewMode !== "browser") return;

    // 一旦iframeURLを空にして、直後に再設定することでリロード効果を得る
    const currentIframe = activeTab.currentIframeUrl;
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, currentIframeUrl: "" } : t))
    );
    setTimeout(() => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, currentIframeUrl: currentIframe } : t))
      );
    }, 50);
  };

  // 指定タブをホームへ戻す
  const handleGoHomeForTab = (tabId: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;
        const histUpdate = pushToHistory(t, "home");
        return {
          ...t,
          title: settings.lang === "ja" ? "新しいタブ" : "New Tab",
          url: "",
          currentIframeUrl: "",
          viewMode: "home",
          ...histUpdate,
        };
      })
    );
  };

  // ホームへ戻る
  const handleGoHome = () => {
    if (!activeTab) return;
    handleGoHomeForTab(activeTab.id);
  };

  // プロキシ解除トグルスイッチ（削除済み・ダイレクト固定）

  const isChrome = (settings.browserDesign || "firefox") === "chrome";

  // テーマごとの全体背景色や配色設定（Chrome / Firefox デザインに応じて調整）
  const themeStyles = (isChrome
    ? {
        classic: {
          appBg: "bg-[#202124]",
          contentBg: "bg-[#202124]",
          text: "text-gray-100",
          loaderText: "text-gray-400",
        },
        light: {
          appBg: "bg-[#dee1e6]",
          contentBg: "bg-white",
          text: "text-gray-900",
          loaderText: "text-gray-600",
        },
        midnight: {
          appBg: "bg-[#0c0c0d]",
          contentBg: "bg-[#0c0c0d]",
          text: "text-gray-100",
          loaderText: "text-gray-500",
        },
        sunset: {
          appBg: "bg-[#2a1414]",
          contentBg: "bg-[#3c1e1e]",
          text: "text-gray-100",
          loaderText: "text-gray-400",
        },
      }
    : {
        classic: {
          appBg: "bg-[#1c1b22]",
          contentBg: "bg-[#2b2a33]",
          text: "text-gray-100",
          loaderText: "text-gray-400",
        },
        light: {
          appBg: "bg-[#e3e3e9]",
          contentBg: "bg-[#f0f0f4]",
          text: "text-gray-900",
          loaderText: "text-gray-600",
        },
        midnight: {
          appBg: "bg-[#16161a]",
          contentBg: "bg-[#0c0c0d]",
          text: "text-gray-100",
          loaderText: "text-gray-500",
        },
        sunset: {
          appBg: "bg-[#2a1414]",
          contentBg: "bg-[#3c1e1e]",
          text: "text-gray-100",
          loaderText: "text-gray-400",
        },
      })[settings.theme] || {
    appBg: "bg-[#1c1b22]",
    contentBg: "bg-[#2b2a33]",
    text: "text-gray-100",
    loaderText: "text-gray-400",
  };

  const isVertical = settings.tabLayout === "vertical";

  return (
    <div className={`flex ${isVertical ? "flex-row" : "flex-col"} h-screen ${themeStyles.appBg} font-sans ${themeStyles.text} overflow-hidden transition-colors duration-200`}>
      
      {/* Pキー長押しプログレスインジケーター */}
      {showProgress && (
        <div className="fixed bottom-6 left-6 bg-[#1c1b22]/95 border border-[#0060df]/50 rounded-xl p-4 shadow-2xl z-50 flex flex-col gap-2 select-none animate-fade-in">
          <div className="flex items-center gap-2 text-xs text-[#00ddff] font-semibold">
            <div className="w-2 h-2 rounded-full bg-[#00ddff] animate-ping" />
            <span>Workers連携コードを開いています... Pキー長押し中</span>
          </div>
          <div className="w-56 bg-gray-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#0060df] via-[#00ddff] to-cyan-400 h-2 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 font-mono">
            <span>Progress: {Math.round(progress)}%</span>
            <span>あと {Math.max(0, 2 - (progress / 100) * 2).toFixed(1)} 秒</span>
          </div>
        </div>
      )}

      {/* 1. 垂直（サイドバー）タブバー */}
      {isVertical && (
        <BrowserTabs
          tabs={tabs}
          activeTabId={activeTabId}
          onSelectTab={handleSelectTab}
          onCloseTab={handleCloseTab}
          onAddTab={handleAddTab}
          settings={settings}
          isSplitMode={isSplitMode}
          leftTabId={leftTabId}
          rightTabId={rightTabId}
        />
      )}

      {/* 右側のメイン領域 */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* 2. 水平タブバー（上部） */}
        {!isVertical && (
          <BrowserTabs
            tabs={tabs}
            activeTabId={activeTabId}
            onSelectTab={handleSelectTab}
            onCloseTab={handleCloseTab}
            onAddTab={handleAddTab}
            settings={settings}
            isSplitMode={isSplitMode}
            leftTabId={leftTabId}
            rightTabId={rightTabId}
          />
        )}

        {/* 3. ツールバー */}
        {activeTab && (
          <BrowserToolbar
            activeTab={activeTab}
            onNavigateHistory={handleNavigateHistory}
            onRefresh={handleRefresh}
            onGoHome={handleGoHome}
            onSearch={handleNavigate}
            onOpenExport={handleOpenExport}
            settings={settings}
            onChangeSettings={setSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onRemoveFavorite={handleRemoveFavorite}
            onAddFavorite={handleAddFavorite}
            isSplitMode={isSplitMode}
            onToggleSplitMode={handleToggleSplitMode}
          />
        )}

        {/* 4. コンテンツエリア (マルチタブ・状態維持キープアライブ + 2分割モード) */}
        <div
          ref={contentContainerRef}
          className={`flex-1 relative overflow-hidden transition-colors duration-200 ${themeStyles.contentBg}`}
          id="browser-content-container"
        >
          {/* 2分割モード時のペインヘッダー（左右それぞれに何を当てはめるか選択可能） */}
          {isSplitMode && (["left", "right"] as const).map((pane) => {
            const paneTabId = pane === "left" ? leftTabId : rightTabId;
            const paneTab = tabs.find((t) => t.id === paneTabId);
            const isFocused = activePane === pane;
            const isPickerOpen = openPickerPane === pane;
            const isLight = settings.theme === "light";
            const paneStyle =
              pane === "left"
                ? { left: 0, width: `calc(${splitRatio}% - 3px)` }
                : { right: 0, width: `calc(${100 - splitRatio}% - 3px)` };

            return (
              <div
                key={`pane-header-${pane}`}
                style={paneStyle}
                onMouseDown={() => focusPane(pane)}
                className={`absolute top-0 h-9 z-30 flex items-center justify-between gap-2 px-2.5 border-b select-none transition-colors ${
                  isLight
                    ? isFocused
                      ? "bg-[#e8f0fe] border-[#1a73e8]/40 text-[#202124]"
                      : "bg-[#f1f3f4] border-gray-300 text-gray-700"
                    : isFocused
                      ? "bg-[#232836] border-[#1a73e8]/60 text-white"
                      : "bg-[#1a1a20] border-white/10 text-gray-400"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1 relative" ref={isPickerOpen ? pickerMenuRef : undefined}>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      pane === "left"
                        ? isFocused
                          ? "bg-[#1a73e8] text-white"
                          : "bg-[#1a73e8]/25 text-[#8ab4f8]"
                        : isFocused
                          ? "bg-emerald-600 text-white"
                          : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {settings.lang === "ja" ? (pane === "left" ? "左" : "右") : pane === "left" ? "L" : "R"}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      focusPane(pane);
                      setPickerUrlInput(paneTab?.url || "");
                      setOpenPickerPane(isPickerOpen ? null : pane);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium min-w-0 max-w-full truncate border transition-colors cursor-pointer ${
                      isLight
                        ? "bg-white/90 hover:bg-white border-gray-300 text-gray-800"
                        : "bg-black/30 hover:bg-black/50 border-white/10 text-gray-100"
                    }`}
                    title="この画面に表示するタブやページを選択"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{paneTab?.title || "未選択"}</span>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  </button>

                  {/* 何を当てはめるか決めるドロップダウン */}
                  {isPickerOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute top-full left-0 mt-1.5 w-80 max-w-[calc(100vw-24px)] rounded-xl shadow-2xl border p-2.5 z-50 space-y-2.5 ${
                        isLight
                          ? "bg-white border-gray-200 text-gray-900"
                          : "bg-[#1f2026] border-white/15 text-gray-100"
                      }`}
                    >
                      {/* URL / 検索ワードを直接開く */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = pickerUrlInput.trim();
                          if (!val) return;
                          let targetId = paneTabId;
                          if (!targetId) {
                            const created = createFreshHomeTab();
                            setTabs((prev) => [...prev, created]);
                            targetId = created.id;
                            assignTabToPane(pane, targetId);
                          }
                          handleNavigateForTab(targetId, val);
                          setOpenPickerPane(null);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={pickerUrlInput}
                          onChange={(e) => setPickerUrlInput(e.target.value)}
                          placeholder="URL または検索ワードを入力..."
                          className={`flex-1 min-w-0 text-xs px-2.5 py-1.5 rounded-lg border outline-none ${
                            isLight
                              ? "bg-gray-50 border-gray-300 text-gray-900 focus:border-[#1a73e8]"
                              : "bg-[#121317] border-white/15 text-white focus:border-[#8ab4f8]"
                          }`}
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-lg bg-[#1a73e8] hover:bg-[#1765cc] text-white text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          開く
                        </button>
                      </form>

                      {/* よく使う画面を割り当て */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-1 mb-1">
                          この画面にページを割り当て
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (paneTabId) handleGoHomeForTab(paneTabId);
                              setOpenPickerPane(null);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-left cursor-pointer ${
                              isLight ? "hover:bg-gray-100" : "hover:bg-white/10"
                            }`}
                          >
                            <Home className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span className="truncate">ホーム</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (paneTabId) handleNavigateForTab(paneTabId, "https://www.google.com/?hl=ja");
                              setOpenPickerPane(null);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-left cursor-pointer ${
                              isLight ? "hover:bg-gray-100" : "hover:bg-white/10"
                            }`}
                          >
                            <Search className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                            <span className="truncate">Google 検索</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (paneTabId) handleNavigateForTab(paneTabId, "https://www.google.com/search?q=AI&udm=50&hl=ja");
                              setOpenPickerPane(null);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-left cursor-pointer ${
                              isLight ? "hover:bg-gray-100" : "hover:bg-white/10"
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span className="truncate">AI モード</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (paneTabId) handleNavigateForTab(paneTabId, "https://www.youtube.com");
                              setOpenPickerPane(null);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-left cursor-pointer ${
                              isLight ? "hover:bg-gray-100" : "hover:bg-white/10"
                            }`}
                          >
                            <Youtube className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            <span className="truncate">YouTube</span>
                          </button>
                        </div>
                      </div>

                      {/* 開いているタブから割り当て */}
                      <div>
                        <div className="flex items-center justify-between px-1 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            開いているタブを選択
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const fresh = createFreshHomeTab();
                              setTabs((prev) => [...prev, fresh]);
                              assignTabToPane(pane, fresh.id);
                            }}
                            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#8ab4f8] hover:underline cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> 新規タブで開く
                          </button>
                        </div>
                        <div className="max-h-44 overflow-y-auto space-y-1 pr-0.5">
                          {tabs.map((tabItem) => {
                            const isThisPane = tabItem.id === paneTabId;
                            const isOtherPane = tabItem.id === (pane === "left" ? rightTabId : leftTabId);
                            return (
                              <button
                                key={tabItem.id}
                                type="button"
                                onClick={() => assignTabToPane(pane, tabItem.id)}
                                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-left cursor-pointer transition-colors ${
                                  isThisPane
                                    ? "bg-[#1a73e8]/20 text-[#8ab4f8] font-semibold"
                                    : isLight
                                      ? "hover:bg-gray-100 text-gray-800"
                                      : "hover:bg-white/10 text-gray-200"
                                }`}
                              >
                                <span className="truncate flex-1">{tabItem.title}</span>
                                <span className="text-[10px] shrink-0 opacity-75">
                                  {isThisPane ? "表示中" : isOtherPane ? "入れ替え" : "選択"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ペイン操作（左右入れ替え / 閉じる） */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSwapSplitPanes();
                    }}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      isLight ? "hover:bg-black/10 text-gray-600" : "hover:bg-white/10 text-gray-300"
                    }`}
                    title="左右の画面を入れ替え"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseSplitPane(pane);
                    }}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      isLight ? "hover:bg-black/10 text-gray-600" : "hover:bg-white/10 text-gray-300"
                    }`}
                    title="この側の分割を閉じる"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* 2分割スプリッター（ドラッグで幅調整・ダブルクリックで50:50リセット） */}
          {isSplitMode && (
            <div
              onPointerDown={(e) => {
                e.preventDefault();
                setIsResizingSplit(true);
              }}
              onDoubleClick={() => setSplitRatio(50)}
              style={{ left: `calc(${splitRatio}% - 3px)` }}
              className={`absolute top-0 bottom-0 w-[6px] z-40 cursor-col-resize flex items-center justify-center transition-colors ${
                isResizingSplit
                  ? "bg-[#1a73e8]"
                  : "bg-[#38383d] hover:bg-[#1a73e8]/80"
              }`}
              title="ドラッグで幅を調整（ダブルクリックで均等）"
            >
              <div className="w-[2px] h-8 rounded-full bg-white/40" />
            </div>
          )}

          {tabs.map((t) => {
            const isLeftPane = isSplitMode && t.id === leftTabId;
            const isRightPane = isSplitMode && t.id === rightTabId;
            const isActiveSingle = !isSplitMode && t.id === activeTabId;
            const isVisible = isSplitMode ? isLeftPane || isRightPane : isActiveSingle;

            const wrapperStyle: React.CSSProperties | undefined = isLeftPane
              ? { width: `calc(${splitRatio}% - 3px)` }
              : isRightPane
                ? { width: `calc(${100 - splitRatio}% - 3px)` }
                : undefined;

            const wrapperClass = isSplitMode
              ? isLeftPane
                ? `absolute top-9 bottom-0 left-0 z-10 overflow-hidden ${activePane === "left" ? "ring-1 ring-inset ring-[#1a73e8]/50" : ""}`
                : isRightPane
                  ? `absolute top-9 bottom-0 right-0 z-10 overflow-hidden ${activePane === "right" ? "ring-1 ring-inset ring-emerald-500/50" : ""}`
                  : "absolute inset-0 w-0 h-0 overflow-hidden invisible pointer-events-none"
              : isActiveSingle
                ? "w-full h-full relative"
                : "absolute inset-0 w-0 h-0 overflow-hidden invisible pointer-events-none";

            return (
              <div
                key={t.id}
                style={wrapperStyle}
                onMouseDownCapture={() => {
                  if (isSplitMode) {
                    if (isLeftPane) focusPane("left");
                    else if (isRightPane) focusPane("right");
                  }
                }}
                className={wrapperClass}
                id={`tab-content-wrapper-${t.id}`}
              >
                {t.viewMode === "home" && (
                  <BrowserNewTab 
                    onSearch={(q) => handleNavigateForTab(t.id, q)} 
                    settings={settings}
                    onChangeSettings={setSettings}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                    favorites={favorites}
                    onRemoveFavorite={handleRemoveFavorite}
                    onAddFavorite={handleAddFavorite}
                  />
                )}
                {t.viewMode === "browser" && (
                  isYoutubeUrl(t.url) ? (
                    <YouTubePlayerView
                      url={t.url}
                      apiBaseUrl={
                        (settings.customProxyUrl && settings.customProxyUrl.trim().replace(/\/+$/, "")) ||
                        (!isLocalBackendHost() ? DEFAULT_WORKER_PROXY_URL : "")
                      }
                      fallbackApiBaseUrl={
                        !settings.customProxyUrl?.trim() && isLocalBackendHost()
                          ? DEFAULT_WORKER_PROXY_URL
                          : undefined
                      }
                      onNavigate={(newUrl) => handleNavigateForTab(t.id, newUrl)}
                      onTitleChange={(newTitle) => handleUpdateTabTitle(t.id, newTitle)}
                    />
                  ) : (
                    <BrowserFrame
                      tab={t}
                      onRefresh={() => {
                        const currentIframe = t.currentIframeUrl;
                        setTabs((prev) => prev.map((item) => (item.id === t.id ? { ...item, currentIframeUrl: "" } : item)));
                        setTimeout(() => {
                          setTabs((prev) => prev.map((item) => (item.id === t.id ? { ...item, currentIframeUrl: currentIframe } : item)));
                        }, 50);
                      }}
                      onInternalNavigate={(actualUrl) => handleInternalNavigate(t.id, actualUrl)}
                      onTitleChange={(newTitle) => handleUpdateTabTitle(t.id, newTitle)}
                      isResizingSplit={isResizingSplit}
                    />
                  )
                )}
                {t.viewMode === "export" && (
                  <ExportPanel />
                )}
                {!isVisible && null}
              </div>
            );
          })}
          {tabs.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-gray-500 animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* カスタマイズ設定ドロワー */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onChangeSettings={setSettings}
        onResetFavorites={handleResetFavorites}
      />

    </div>
  );
}
