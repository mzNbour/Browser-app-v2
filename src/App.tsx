import React, { useState, useEffect, useCallback } from "react";
import { TabState, AppSettings, FavoriteItem } from "./types";
import BrowserTabs from "./components/BrowserTabs";
import BrowserToolbar from "./components/BrowserToolbar";
import BrowserNewTab from "./components/BrowserNewTab";
import BrowserFrame from "./components/BrowserFrame";
import ExportPanel from "./components/ExportPanel";
import SettingsPanel from "./components/SettingsPanel";
import { Loader2 } from "lucide-react";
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

export default function App() {
  const [tabs, setTabs] = useState<TabState[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("");
  const [showProgress, setShowProgress] = useState(false);
  const [progress, setProgress] = useState(0);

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

  // iframeからのメッセージ（内部遷移・リダイレクトURL同期）を受け取るリスナー
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || !activeTabId) return;
      if (e.data.type === "IFRAME_NAVIGATE") {
        const targetUrl = e.data.url;
        if (targetUrl) {
          handleInternalNavigate(activeTabId, targetUrl);
        }
      } else if (e.data.type === "IFRAME_URL_SYNC") {
        const syncedUrl = e.data.url;
        if (syncedUrl && syncedUrl !== "about:blank" && !syncedUrl.startsWith("about:")) {
          const cleanUrl = extractCleanUrl(syncedUrl);
          if (cleanUrl) {
            setTabs((prev) =>
              prev.map((t) => {
                if (t.id !== activeTabId) return t;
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
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [activeTabId, settings.customProxyUrl]);

  // 新規タブの追加
  const handleAddTab = () => {
    const newId = "tab-" + Math.random().toString(36).substr(2, 9);
    const newTab: TabState = {
      id: newId,
      title: settings.lang === "ja" ? "新しいタブ" : "New Tab",
      url: "",
      currentIframeUrl: "",
      history: ["home"],
      historyIndex: 0,
      viewMode: "home",
      isLoading: false,
      useProxy: false,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newId);
  };

  // タブのクローズ
  const handleCloseTab = (idToClose: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    setTabs((prev) => {
      // タブが1個しかない場合は絶対に閉じない（不具合防止・セキュリティガード）
      if (prev.length <= 1) return prev;

      const index = prev.findIndex((t) => t.id === idToClose);
      if (index === -1) return prev;

      const newTabs = prev.filter((t) => t.id !== idToClose);

      // 閉じたタブがアクティブだった場合、別タブを選択
      if (activeTabId === idToClose) {
        const nextActiveIndex = index === 0 ? 0 : index - 1;
        setActiveTabId(newTabs[nextActiveIndex].id);
      }

      return newTabs;
    });
  };

  // タブ選択
  const handleSelectTab = (id: string) => {
    setActiveTabId(id);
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

  // Webサイトへのナビゲーション・検索
  const handleNavigate = (input: string) => {
    if (!activeTab) return;

    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    // Google等のリダイレクトURLの場合は目的のURLを即時復元
    let targetUrl = extractCleanUrl(trimmedInput);

    // 既知の主要Webサービスショートカット（youtube, yahoo, wikipedia等）のスマート補完
    const lowerKey = targetUrl.toLowerCase();
    if (COMMON_SITES[lowerKey]) {
      targetUrl = COMMON_SITES[lowerKey];
    }

    const isUrl = /^https?:\/\//i.test(targetUrl) || (targetUrl.includes(".") && !targetUrl.includes(" "));

    if (!isUrl) {
      // 検索ワードの場合は設定された検索エンジンへ
      targetUrl = buildSearchUrl(targetUrl, settings.searchEngine || "google", settings.lang);
    } else if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `https://${targetUrl}`;
    }

    const title = !isUrl ? deriveTitleFromUrl(targetUrl) || trimmedInput : deriveTitleFromUrl(targetUrl);

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTabId) return t;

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

  // ホームへ戻る
  const handleGoHome = () => {
    if (!activeTab) return;

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTabId) return t;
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
          />
        )}

        {/* 4. コンテンツエリア (マルチタブ・状態維持キープアライブ) */}
        <div className={`flex-1 relative overflow-hidden transition-colors duration-200 ${themeStyles.contentBg}`} id="browser-content-container">
          {tabs.map((t) => {
            const isActive = t.id === activeTabId;
            return (
              <div
                key={t.id}
                className={isActive ? "w-full h-full relative" : "absolute inset-0 w-0 h-0 overflow-hidden invisible pointer-events-none"}
                id={`tab-content-wrapper-${t.id}`}
              >
                {t.viewMode === "home" && (
                  <BrowserNewTab 
                    onSearch={handleNavigate} 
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
                      onNavigate={(newUrl) => handleNavigate(newUrl)}
                      onTitleChange={(newTitle) => handleUpdateTabTitle(t.id, newTitle)}
                    />
                  ) : (
                    <BrowserFrame
                      tab={t}
                      onRefresh={handleRefresh}
                      onInternalNavigate={(actualUrl) => handleInternalNavigate(t.id, actualUrl)}
                      onTitleChange={(newTitle) => handleUpdateTabTitle(t.id, newTitle)}
                    />
                  )
                )}
                {t.viewMode === "export" && (
                  <ExportPanel />
                )}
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
