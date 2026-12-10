export const EXPORT_FILES = {
  indexHtml: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Aboard Web Browser</title>
  <link rel="stylesheet" href="style.css">
  <!-- Lucide Icons for nice UI icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body>
  <div class="browser-container">
    <!-- 1. Firefox風 タブバー -->
    <header class="tab-bar">
      <div class="tabs-container" id="tabs-container">
        <!-- JavaScriptでタブが動的に追加されます -->
      </div>
      <button class="add-tab-btn" id="add-tab-btn" title="新しいタブを開く">
        <i data-lucide="plus"></i>
      </button>
    </header>

    <!-- 2. ナビゲーション＆アドレスバー -->
    <div class="toolbar">
      <div class="nav-buttons">
        <button class="nav-btn" id="back-btn" disabled title="戻る">
          <i data-lucide="arrow-left"></i>
        </button>
        <button class="nav-btn" id="forward-btn" disabled title="進む">
          <i data-lucide="arrow-right"></i>
        </button>
        <button class="nav-btn" id="refresh-btn" title="更新">
          <i data-lucide="rotate-cw"></i>
        </button>
        <button class="nav-btn" id="home-btn" title="ホーム（新しいタブ）">
          <i data-lucide="home"></i>
        </button>
      </div>
      
      <div class="address-bar-container">
        <i data-lucide="globe" class="address-icon" style="width: 14px; height: 14px; color: #8f8f9d; margin-right: 8px;"></i>
        <input type="text" id="address-input" class="address-input" placeholder="Google で検索、または URL を入力します...">
        
        <button class="search-go-btn" id="search-go-btn" title="検索を実行">
          <i data-lucide="search"></i>
        </button>
      </div>

      <button class="proxy-toggle-btn" id="proxy-toggle-btn" title="プロキシ接続のオン/オフ">
        <div class="status-dot"></div>
        <span>プロキシ</span>
      </button>
    </div>

    <!-- 3. メインコンテンツエリア -->
    <main class="content-area" id="content-area">
      <!-- JavaScriptによって画面が切り替わります -->
    </main>
  </div>

  <!-- Lucide アイコンのレンダリング初期化 -->
  <script>
    lucide.createIcons();
  </script>
  <script src="app.js"></script>
</body>
</html>`,

  styleCss: `/* Aboard モダンブラウザUI スタイルシート */
:root {
  --bg-color: #0c0c0d;          /* 超ダークカラー */
  --toolbar-bg: #1c1b22;       /* ツールバー、アクティブタブの背景 */
  --tab-inactive: transparent; /* 非アクティブタブの背景 */
  --text-color: #fbfbfe;       /* 文字色 */
  --text-muted: #bfbfc9;       /* 落ち着いた文字色 */
  --accent-color: #0060df;     /* アクセント（Aboardブルー） */
  --input-bg: #2b2a33;         /* 入力欄の背景 */
  --border-color: #38383d;     /* 境界線 */
  --card-bg: #1c1b22;          /* カード背景 */
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--bg-color);
  color: var(--text-color);
  overflow: hidden;
  height: 100vh;
}

.browser-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* 1. タブバー */
.tab-bar {
  display: flex;
  align-items: center;
  background-color: var(--bg-color);
  padding: 10px 12px 4px 12px;
  border-bottom: 1px solid var(--border-color);
  height: 48px;
}

.tabs-container {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  max-width: calc(100% - 44px);
  align-items: center;
  height: 100%;
}

.tab {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--tab-inactive);
  color: var(--text-muted);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 11px;
  max-width: 180px;
  min-width: 100px;
  white-space: nowrap;
  position: relative;
  transition: background-color 0.15s, color 0.15s;
  border: 1px solid transparent;
}

.tab:hover {
  background-color: rgba(43, 42, 51, 0.5);
  color: var(--text-color);
}

.tab.active {
  background-color: var(--toolbar-bg);
  color: var(--text-color);
  border-color: var(--border-color);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  z-index: 10;
}

.tab-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  border-radius: 4px;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.1s, color 0.1s;
}

.tab-close:hover {
  background-color: rgba(255, 255, 255, 0.15);
  color: var(--text-color);
}

.add-tab-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-left: 8px;
  transition: background-color 0.15s, color 0.15s;
}

.add-tab-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--text-color);
}

/* 2. ツールバー */
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: var(--toolbar-bg);
  padding: 8px 16px;
  border-bottom: 1px solid var(--border-color);
  height: 48px;
}

.nav-buttons {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-btn {
  background: transparent;
  border: none;
  color: var(--text-color);
  width: 28px;
  height: 28px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s;
}

.nav-btn:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-btn:disabled {
  color: #5a5a5f;
  cursor: default;
  opacity: 0.5;
}

.address-bar-container {
  flex: 1;
  display: flex;
  align-items: center;
  background-color: var(--input-bg);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 4px 10px;
  height: 32px;
}

.address-bar-container:focus-within {
  border-color: #0060df;
  box-shadow: 0 0 0 2px rgba(0, 96, 223, 0.25);
}

.address-icon {
  margin-right: 8px;
}

.address-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-color);
  font-size: 13px;
  width: 100%;
}

.search-go-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

.search-go-btn:hover {
  color: var(--text-color);
}

.proxy-toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(28, 27, 34, 0.6);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  border-radius: 6px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 500;
  transition: all 0.15s;
  height: 32px;
}

.proxy-toggle-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 148, 0, 0.3);
}

.proxy-toggle-btn.enabled {
  background-color: rgba(255, 148, 0, 0.15);
  border-color: rgba(255, 148, 0, 0.4);
  color: var(--accent-color);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #5a5a5f;
}

.proxy-toggle-btn.enabled .status-dot {
  background-color: var(--accent-color);
  box-shadow: 0 0 6px var(--accent-color);
}

/* 4. コンテンツエリア */
.content-area {
  flex: 1;
  background-color: var(--toolbar-bg);
  position: relative;
  overflow: hidden;
}

.tab-content-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.tab-content-wrapper.hidden {
  position: absolute;
  inset: 0;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
}

/* A. 新規タブホーム画面 */
.new-tab-home {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  height: 100%;
  width: 100%;
  padding-top: 40px;
  overflow-y: auto;
}

.firefox-logo-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 32px;
}

.firefox-logo-container {
  width: 72px;
  height: 72px;
  position: relative;
  margin-bottom: 16px;
}

.firefox-logo-glow {
  position: absolute;
  inset: -10px;
  background: radial-gradient(circle, rgba(255,148,0,0.3) 0%, rgba(255,148,0,0) 70%);
  border-radius: 50%;
  filter: blur(4px);
}

.firefox-logo-earth {
  position: absolute;
  inset: 10px;
  background: radial-gradient(circle at 30% 30%, #00a2ed 0%, #004d9c 100%);
  border-radius: 50%;
  box-shadow: inset -4px -4px 10px rgba(0,0,0,0.6);
}

.firefox-logo-fox {
  position: absolute;
  inset: 0;
  background: conic-gradient(from 120deg at 50% 50%, #ff5c00 0%, #ff9400 40%, #ffc000 80%, #ff5c00 100%);
  border-radius: 50%;
  clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
  transform: rotate(-15deg);
}

.firefox-logo-area h1 {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: var(--text-color);
}

.firefox-logo-area h1 span {
  background: linear-gradient(to right, #ff9400, #ff5c00);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 900;
}

.firefox-logo-area p {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 10px;
  line-height: 1.5;
}

.home-search-container {
  width: 100%;
  max-width: 560px;
  display: flex;
  background-color: rgba(28, 27, 34, 0.9);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  padding: 10px 18px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.4);
  backdrop-filter: blur(8px);
}

.home-search-container:focus-within {
  border-color: rgba(255, 148, 0, 0.8);
  box-shadow: 0 0 0 2px rgba(255, 148, 0, 0.2);
}

.home-search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-color);
  font-size: 16px;
}

.home-search-btn {
  background: transparent;
  border: none;
  color: var(--accent-color);
  cursor: pointer;
  display: flex;
  align-items: center;
}

/* B. ブラウザフレーム画面 */
.browser-frame-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.connection-status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #14131a;
  padding: 6px 12px;
  font-size: 11px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-color);
}

.status-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-indicator.proxy {
  color: var(--accent-color);
}

.status-indicator.direct {
  color: #00ff66;
}

.status-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ext-link {
  color: var(--text-muted);
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 2px;
}

.ext-link:hover {
  color: var(--text-color);
}

.iframe-viewport {
  flex: 1;
  position: relative;
  background-color: #fff;
}

.iframe-viewport iframe {
  width: 100%;
  height: 100%;
  border: none;
}

/* C. ローディングプログレスバー */
.iframe-progress-bar-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: transparent;
  z-index: 100;
  pointer-events: none;
  opacity: 1;
  transition: opacity 0.3s;
}

.iframe-progress-bar {
  height: 100%;
  background: linear-gradient(to right, #0060df, #00ddff, #00f0ff);
  width: 0%;
  transition: width 0.3s ease-out;
  box-shadow: 0 0 8px rgba(0, 221, 255, 0.7);
}
`,

  appJs: `/**
 * FoxTab Web Browser - フロントエンドメインロジック (app.js)
 */

const WORKER_API_BASE = window.location.origin.includes("localhost") || window.location.origin.includes("3000") || window.location.origin.includes("run.app")
  ? "/api" // ローカル開発またはAI Studio上でのAPIパス
  : "https://shrill-union-5557.mozunbu0123.workers.dev"; // ←本番WorkerのURLを入力

let tabs = [];
let activeTabId = null;

// DOM要素
const tabsContainer = document.getElementById("tabs-container");
const addTabBtn = document.getElementById("add-tab-btn");
const addressInput = document.getElementById("address-input");
const searchGoBtn = document.getElementById("search-go-btn");
const backBtn = document.getElementById("back-btn");
const forwardBtn = document.getElementById("forward-btn");
const refreshBtn = document.getElementById("refresh-btn");
const homeBtn = document.getElementById("home-btn");
const contentArea = document.getElementById("content-area");
const proxyToggleBtn = document.getElementById("proxy-toggle-btn");

function generateId() {
  return "tab-" + Math.random().toString(36).substr(2, 9);
}

function init() {
  addTabBtn.addEventListener("click", () => createNewTab());
  addressInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleAddressSubmit();
  });
  searchGoBtn.addEventListener("click", handleAddressSubmit);
  
  backBtn.addEventListener("click", () => navigateHistory(-1));
  forwardBtn.addEventListener("click", () => navigateHistory(1));
  refreshBtn.addEventListener("click", () => refreshTab());
  homeBtn.addEventListener("click", () => goHome());

  if (proxyToggleBtn) {
    proxyToggleBtn.addEventListener("click", handleToggleProxy);
  }

  // iframeからのメッセージ（内部遷移）を受け取って状態を更新
  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "IFRAME_NAVIGATE") {
      const targetUrl = e.data.url;
      const tab = tabs.find(t => t.id === activeTabId);
      if (tab && targetUrl && targetUrl !== tab.url) {
        tab.url = targetUrl;
        tab.currentIframeUrl = resolveIframeUrl(targetUrl, tab.useProxy);
        const isSearch = targetUrl.includes("google.com/search");
        tab.title = isSearch ? "Google検索結果" : targetUrl.replace(/^https?:\\/\\/(www\\.)?/, "");
        tab.viewMode = "browser";
        
        pushToHistory(tab, targetUrl);
        renderTabs();
        renderContent();
        updateToolbar();
      }
    }
  });

  createNewTab();
}

function createNewTab() {
  const tabId = generateId();
  const newTab = {
    id: tabId,
    title: "新しいタブ",
    url: "",
    currentIframeUrl: "",
    viewMode: "home", // "home" | "browser"
    useProxy: true,  // デフォルトでセキュリティ回避プロキシを使用
    history: ["home"],
    historyIndex: 0
  };

  tabs.push(newTab);
  setActiveTab(tabId);
}

function setActiveTab(tabId) {
  activeTabId = tabId;
  renderTabs();
  renderContent();
  updateToolbar();
}

function closeTab(tabId, event) {
  if (event) event.stopPropagation();

  const tabIndex = tabs.findIndex(t => t.id === tabId);
  if (tabIndex === -1) return;

  if (tabs.length === 1) {
    tabs = [];
    createNewTab();
    return;
  }

  if (activeTabId === tabId) {
    const nextActiveIndex = tabIndex === 0 ? 1 : tabIndex - 1;
    activeTabId = tabs[nextActiveIndex].id;
  }

  tabs.splice(tabIndex, 1);
  renderTabs();
  renderContent();
  updateToolbar();
}

function navigateHistory(direction) {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) return;

  const targetIndex = tab.historyIndex + direction;
  if (targetIndex >= 0 && targetIndex < tab.history.length) {
    tab.historyIndex = targetIndex;
    const historyState = tab.history[targetIndex];
    
    if (historyState === "home") {
      tab.viewMode = "home";
      tab.url = "";
      tab.currentIframeUrl = "";
      tab.title = "新しいタブ";
    } else {
      tab.viewMode = "browser";
      tab.url = historyState;
      tab.currentIframeUrl = resolveIframeUrl(historyState, tab.useProxy);
      tab.title = cleanTitle(historyState);
    }

    renderTabs();
    
    // 該当する iframe やホームを即座に再描画・更新
    const wrapper = document.getElementById("tab-wrapper-" + tab.id);
    if (wrapper) {
      renderTabView(tab, wrapper);
    }

    renderContent();
    updateToolbar();
  }
}

function refreshTab() {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) return;

  if (tab.viewMode === "browser") {
    const wrapper = document.getElementById("tab-wrapper-" + tab.id);
    if (wrapper) {
      const iframe = wrapper.querySelector("iframe");
      if (iframe) {
        const currentSrc = iframe.src;
        iframe.src = "";
        setTimeout(() => {
          iframe.src = currentSrc;
        }, 50);
      }
    }
  }
}

function goHome() {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) return;

  tab.viewMode = "home";
  tab.url = "";
  tab.currentIframeUrl = "";
  tab.title = "新しいタブ";
  
  pushToHistory(tab, "home");
  
  renderTabs();
  
  const wrapper = document.getElementById("tab-wrapper-" + tab.id);
  if (wrapper) {
    renderTabView(tab, wrapper);
  }

  renderContent();
  updateToolbar();
}

function handleAddressSubmit() {
  const value = addressInput.value.trim();
  if (!value) return;

  navigateBrowser(value);
}

function navigateBrowser(input) {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) return;

  let targetUrl = input.trim();
  
  // GoogleリダイレクトURL等の解除
  if (targetUrl.includes("google.") && (targetUrl.includes("/url?") || targetUrl.includes("q=") || targetUrl.includes("url="))) {
    try {
      const urlObj = new URL(targetUrl.startsWith("http") ? targetUrl : "https://" + targetUrl);
      const q = urlObj.searchParams.get("q") || urlObj.searchParams.get("url");
      if (q && /^https?:\/\//i.test(q)) {
        targetUrl = decodeURIComponent(q);
      }
    } catch (e) {}
  }

  // 既知のショートカット
  const shortcuts = {
    "youtube": "https://www.youtube.com",
    "yt": "https://www.youtube.com",
    "yahoo": "https://www.yahoo.co.jp",
    "google": "https://www.google.com/?hl=ja",
    "twitter": "https://x.com",
    "x": "https://x.com",
    "github": "https://github.com",
    "wikipedia": "https://ja.wikipedia.org",
    "wiki": "https://ja.wikipedia.org",
    "amazon": "https://www.amazon.co.jp",
    "bing": "https://www.bing.com",
    "duckduckgo": "https://duckduckgo.com"
  };
  const lower = targetUrl.toLowerCase();
  if (shortcuts[lower]) {
    targetUrl = shortcuts[lower];
  }

  // URL判定ロジック
  const isUrl = /^https?:\/\//i.test(targetUrl) || (targetUrl.includes(".") && !targetUrl.includes(" "));
  
  if (!isUrl) {
    targetUrl = "https://www.google.com/search?q=" + encodeURIComponent(targetUrl) + "&hl=ja&ie=UTF-8&oe=UTF-8";
  } else if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = "https://" + targetUrl;
  }

  tab.viewMode = "browser";
  tab.url = targetUrl;
  tab.currentIframeUrl = resolveIframeUrl(targetUrl, tab.useProxy);
  tab.title = cleanTitle(targetUrl);

  pushToHistory(tab, targetUrl);

  renderTabs();
  
  const wrapper = document.getElementById("tab-wrapper-" + tab.id);
  if (wrapper) {
    renderTabView(tab, wrapper);
  }

  renderContent();
  updateToolbar();
}

function handleToggleProxy() {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab || tab.viewMode !== "browser") return;

  tab.useProxy = !tab.useProxy;
  tab.currentIframeUrl = resolveIframeUrl(tab.url, tab.useProxy);
  
  updateToolbar();
  
  const wrapper = document.getElementById("tab-wrapper-" + tab.id);
  if (wrapper) {
    renderTabView(tab, wrapper);
  }
}

function getYoutubeEmbedUrl(urlStr) {
  if (!urlStr) return null;
  try {
    let cleanUrl = urlStr.trim();
    
    // GoogleのリダイレクトURL等の場合は、パラメータから本当のURLを取り出す
    if (cleanUrl.includes("google.") && (cleanUrl.includes("/url?") || cleanUrl.includes("q=") || cleanUrl.includes("url="))) {
      try {
        const urlObj = new URL(cleanUrl.startsWith("http") ? cleanUrl : "https://" + cleanUrl);
        const q = urlObj.searchParams.get("q") || urlObj.searchParams.get("url");
        if (q) {
          cleanUrl = decodeURIComponent(q);
        }
      } catch (e) {}
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(cleanUrl)) {
      return "https://www.youtube-nocookie.com/embed/" + cleanUrl + "?enablejsapi=1&rel=0&iv_load_policy=3";
    }

    const match = cleanUrl.match(/(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/)([^"&?\\/\\s]{11})/i);
    if (match && match[1]) {
      return "https://www.youtube-nocookie.com/embed/" + match[1] + "?enablejsapi=1&rel=0&iv_load_policy=3";
    }
  } catch (error) {
    // ignore
  }
  return null;
}

function resolveIframeUrl(url, useProxy) {
  if (!url) return "";
  
  const youtubeEmbed = getYoutubeEmbedUrl(url);
  if (youtubeEmbed) {
    return youtubeEmbed;
  }

  if (/google\.[a-z.]+/i.test(url)) {
    if (!url.includes("igu=1")) {
      return url + (url.includes("?") ? "&igu=1" : "?igu=1");
    }
    return url;
  }

  if (/youtube\\.com/i.test(url) || /youtu\\.be/i.test(url)) {
    return url;
  }

  if (useProxy) {
    return WORKER_API_BASE + "/proxy?url=" + encodeURIComponent(url);
  }
  return url;
}

function pushToHistory(tab, state) {
  tab.history = tab.history.slice(0, tab.historyIndex + 1);
  if (tab.history[tab.history.length - 1] !== state) {
    tab.history.push(state);
    tab.historyIndex = tab.history.length - 1;
  }
}

function updateToolbar() {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) return;

  addressInput.value = tab.url;
  
  backBtn.disabled = tab.historyIndex <= 0;
  forwardBtn.disabled = tab.historyIndex >= tab.history.length - 1;

  if (proxyToggleBtn) {
    if (tab.viewMode === "browser") {
      proxyToggleBtn.style.display = "flex";
      if (tab.useProxy) {
        proxyToggleBtn.classList.add("enabled");
      } else {
        proxyToggleBtn.classList.remove("enabled");
      }
    } else {
      proxyToggleBtn.style.display = "none";
    }
  }
}

function renderTabs() {
  tabsContainer.innerHTML = "";
  tabs.forEach(tab => {
    const isActive = tab.id === activeTabId;
    
    const tabEl = document.createElement("div");
    tabEl.className = "tab" + (isActive ? " active" : "");
    tabEl.addEventListener("click", () => setActiveTab(tab.id));

    let tabIconHtml = '<i data-lucide="globe" style="width: 14px; height: 14px; color: #ff9400;"></i>';

    tabEl.innerHTML = \`
      \${tabIconHtml}
      <span class="tab-title">\${escapeHtml(tab.title)}</span>
      <button class="tab-close"><i data-lucide="x" style="width: 12px; height: 12px;"></i></button>
    \`;

    tabEl.querySelector(".tab-close").addEventListener("click", (e) => closeTab(tab.id, e));
    tabsContainer.appendChild(tabEl);
  });

  lucide.createIcons();
}

function renderContent() {
  const wrapperIds = tabs.map(t => "tab-wrapper-" + t.id);
  
  // 存在しなくなったタブのラッパーを削除
  const existingWrappers = contentArea.querySelectorAll(".tab-content-wrapper");
  existingWrappers.forEach(w => {
    if (!wrapperIds.includes(w.id)) {
      w.remove();
    }
  });

  tabs.forEach(tab => {
    let wrapper = document.getElementById("tab-wrapper-" + tab.id);
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = "tab-wrapper-" + tab.id;
      wrapper.className = "tab-content-wrapper";
      contentArea.appendChild(wrapper);
      
      // 初回描画
      renderTabView(tab, wrapper);
    }
    
    if (tab.id === activeTabId) {
      wrapper.classList.remove("hidden");
    } else {
      wrapper.classList.add("hidden");
    }
  });
}

function renderTabView(tab, container) {
  container.innerHTML = "";
  if (tab.viewMode === "home") {
    renderHomeView(tab, container);
  } else if (tab.viewMode === "browser") {
    renderBrowserView(tab, container);
  }
}

function renderHomeView(tab, container) {
  const homeEl = document.createElement("div");
  homeEl.className = "new-tab-home";

  homeEl.innerHTML = \`
    <div class="firefox-logo-area">
      <div class="firefox-logo-container">
        <div class="firefox-logo-glow"></div>
        <div class="firefox-logo-earth"></div>
        <div class="firefox-logo-fox"></div>
      </div>
      <h1>Aboard <span>Browser</span></h1>
      <p>Aboardの快適で自由なWebブラウジングを実現するマルチタブWebブラウザ。<br>X-Frame-Options 制限を解除するプロキシエンジンを標準搭載。</p>
    </div>

    <div class="home-search-container">
      <div class="home-search-engine-icon-wrapper">
        <span class="home-search-engine-icon google">G</span>
      </div>
      <input type="text" id="home-search-input-\${tab.id}" class="home-search-input" placeholder="Google で検索するキーワード、または URL を入力...">
      <button id="home-search-btn-\${tab.id}" class="home-search-btn"><i data-lucide="search"></i></button>
    </div>
  \`;

  container.appendChild(homeEl);

  const homeInput = document.getElementById("home-search-input-" + tab.id);
  const homeBtnEl = document.getElementById("home-search-btn-" + tab.id);

  const submitSearch = () => {
    const val = homeInput.value.trim();
    if (val) navigateBrowser(val);
  };

  homeInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitSearch();
  });
  homeBtnEl.addEventListener("click", submitSearch);

  lucide.createIcons();
}

function renderBrowserView(tab, container) {
  // YouTubeの判定
  const youtubeEmbed = getYoutubeEmbedUrl(tab.url);

  const browserEl = document.createElement("div");
  browserEl.className = "browser-frame-container";

  if (youtubeEmbed) {
    browserEl.innerHTML = \`
      <div class="connection-status-bar" style="background:#14141a; border-bottom:1px solid #ff000030;">
        <div class="status-left">
          <div class="status-indicator" style="background:rgba(255,0,0,0.1); color:#ff4e4e; border:1px solid rgba(255,0,0,0.2); display:flex; align-items:center; gap:4px; padding:3px 8px; border-radius:4px; font-size:11px;">
            <i data-lucide="youtube" style="width:14px; height:14px; stroke:#ff4e4e;"></i>
            <span>YouTube プレイヤー</span>
          </div>
          <span style="color:#38383d;">|</span>
          <span style="color:#bfbfc9; font-size:12px;">
            接続拒否を防ぐため埋め込みプレイヤーに自動変換しました
          </span>
        </div>
        <div class="status-right">
          <a class="ext-link" href="\${tab.url}" target="_blank" rel="noopener noreferrer" style="color:#ff4e4e; text-decoration:none; display:flex; align-items:center; gap:4px; font-size:12px;">
            YouTubeで開く <i data-lucide="external-link" style="width:12px; height:12px;"></i>
          </a>
        </div>
      </div>
      <div class="iframe-viewport" style="background:#000;">
        <iframe src="\${youtubeEmbed}&autoplay=1" id="web-iframe-\${tab.id}" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-presentation" style="background:#000; border:none; width:100%; height:100%;"></iframe>
      </div>
    \`;
    container.appendChild(browserEl);
    lucide.createIcons();
    return;
  }

  // 一般的な表示
  const isDirect = !tab.useProxy;
  const isGoogle = /google\\.[a-z.]+/i.test(tab.url);
  
  let statusText = "プロキシ接続中 (X-Frame制限解除)";
  let indicatorClass = "proxy";
  let iconName = "shield-check";
  
  if (isGoogle) {
    statusText = "Google ダイレクト接続 (共有IP制限回避)";
    indicatorClass = "direct";
    iconName = "globe";
  } else if (isDirect) {
    statusText = "ダイレクト接続 (プロキシOFF)";
    indicatorClass = "direct";
    iconName = "eye";
  }

  browserEl.innerHTML = \`
    <div class="connection-status-bar">
      <div class="status-left">
        <div class="status-indicator \${indicatorClass}">
          <i data-lucide="\${iconName}" style="width:14px; height:14px;"></i>
          <span>\${statusText}</span>
        </div>
        <span style="color:#38383d;">|</span>
        <span style="max-width:400px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="\${escapeHtml(tab.currentIframeUrl)}">
          宛先: \${escapeHtml(tab.currentIframeUrl)}
        </span>
      </div>
      <div class="status-right">
        <a class="ext-link" href="\${tab.url}" target="_blank" rel="noopener noreferrer">
          外部で開く <i data-lucide="external-link" style="width:12px; height:12px;"></i>
        </a>
      </div>
    </div>
    <div class="iframe-viewport">
      <div class="iframe-progress-bar-container" id="iframe-progress-container-\${tab.id}">
        <div class="iframe-progress-bar" id="iframe-progress-\${tab.id}"></div>
      </div>
      <iframe src="\${tab.currentIframeUrl}" id="web-iframe-\${tab.id}" sandbox="allow-same-origin allow-scripts allow-forms allow-downloads"></iframe>
    </div>
  \`;

  container.appendChild(browserEl);

  // iframeロード完了検知
  const iframe = document.getElementById("web-iframe-" + tab.id);
  if (iframe) {
    startProgressBar(tab.id);
    iframe.addEventListener("load", () => {
      finishProgressBar(tab.id);

      // iframe内の同一生成元(プロキシ)での内部遷移検知
      try {
        if (iframe.contentWindow) {
          const href = iframe.contentWindow.location.href;
          const urlObj = new URL(href);
          const actualUrl = urlObj.searchParams.get("url");

          if (actualUrl && actualUrl !== tab.url) {
            tab.url = actualUrl;
            tab.currentIframeUrl = resolveIframeUrl(actualUrl, tab.useProxy);
            tab.title = cleanTitle(actualUrl);

            pushToHistory(tab, actualUrl);

            renderTabs();
            updateToolbar();
          }
        }
      } catch (e) {
        console.warn("Could not read iframe location:", e);
      }
    });
  }

  lucide.createIcons();
}

function startProgressBar(tabId) {
  const container = document.getElementById("iframe-progress-container-" + tabId);
  const bar = document.getElementById("iframe-progress-" + tabId);
  if (!container || !bar) return;

  container.style.opacity = "1";
  bar.style.width = "10%";

  const tab = tabs.find(t => t.id === tabId);
  if (tab) {
    if (tab.progressInterval) {
      clearInterval(tab.progressInterval);
    }

    let progress = 10;
    tab.progressInterval = setInterval(() => {
      progress += Math.max(1, Math.floor((90 - progress) * 0.15));
      if (progress >= 90) {
        progress = 90;
        clearInterval(tab.progressInterval);
      }
      bar.style.width = progress + "%";
    }, 150);
  }
}

function finishProgressBar(tabId) {
  const tab = tabs.find(t => t.id === tabId);
  if (tab && tab.progressInterval) {
    clearInterval(tab.progressInterval);
    tab.progressInterval = null;
  }

  const container = document.getElementById("iframe-progress-container-" + tabId);
  const bar = document.getElementById("iframe-progress-" + tabId);
  if (!container || !bar) return;

  bar.style.width = "100%";
  setTimeout(() => {
    container.style.opacity = "0";
  }, 400);
}

function cleanTitle(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch (e) {
    return url;
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

window.addEventListener("DOMContentLoaded", init);
`,

  workerJs: "/**\n * Cloudflare Workers (worker.js) - Iframe Restriction Bypass Web Proxy + Modern Search Renderer\n */\n\nconst MODERN_CHROME_UA =\n  \"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36\";\nconst ANDROID_VR_UA =\n  \"com.google.android.apps.youtube.vr.oculus/1.57.29 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip\";\n\nconst CORS_HEADERS = {\n  \"Access-Control-Allow-Origin\": \"*\",\n  \"Access-Control-Allow-Methods\": \"GET, POST, PUT, DELETE, OPTIONS, PATCH\",\n  \"Access-Control-Allow-Headers\": \"*, X-Aboard-Cookie, Authorization, Content-Type\",\n  \"Access-Control-Expose-Headers\": \"*, X-Aboard-Set-Cookie\",\n};\n\nfunction escapeHtml(str) {\n  return String(str || \"\")\n    .replace(/&/g, \"&amp;\")\n    .replace(/</g, \"&lt;\")\n    .replace(/>/g, \"&gt;\")\n    .replace(/\"/g, \"&quot;\")\n    .replace(/'/g, \"&#39;\");\n}\n\nfunction decodeHtmlEntities(str) {\n  return String(str || \"\")\n    .replace(/&amp;/g, \"&\")\n    .replace(/&lt;/g, \"<\")\n    .replace(/&gt;/g, \">\")\n    .replace(/&quot;/g, '\"')\n    .replace(/&#39;/g, \"'\")\n    .replace(/&middot;/g, \"·\")\n    .replace(/&nbsp;/g, \" \");\n}\n\nfunction sanitizeAllowedSnippetHtml(str) {\n  const placeholders = [];\n  const marked = String(str || \"\").replace(/<\\/?(?:b|strong|em)>/gi, (tag) => {\n    const idx = placeholders.length;\n    placeholders.push(tag.toLowerCase());\n    return `%%TAG_${idx}%%`;\n  });\n  const escaped = escapeHtml(decodeHtmlEntities(marked));\n  return escaped.replace(/%%TAG_(\\d+)%%/g, (_, idx) => placeholders[Number(idx)] || \"\");\n}\n\nfunction decodeBase64Utf8(b64) {\n  let normalized = b64.replace(/-/g, \"+\").replace(/_/g, \"/\");\n  while (normalized.length % 4) normalized += \"=\";\n  const bin = atob(normalized);\n  const bytes = new Uint8Array(bin.length);\n  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);\n  return new TextDecoder().decode(bytes);\n}\n\nfunction getDomainName(urlStr) {\n  try {\n    return new URL(urlStr).hostname.replace(/^www\\./, \"\");\n  } catch {\n    return urlStr;\n  }\n}\n\nfunction stripTags(htmlStr) {\n  return decodeHtmlEntities(String(htmlStr || \"\").replace(/<[^>]+>/g, \" \"))\n    .replace(/\\s+/g, \" \")\n    .trim();\n}\n\nfunction shouldFilterChineseSites(query, hl) {\n  if (hl === \"en\") return false;\n  if (/site:[^\\s]*\\.(cn|tw|hk|mo)\\b/i.test(query)) return false;\n  return true;\n}\n\nfunction isChineseOrTaiwaneseText(text) {\n  const clean = stripTags(text);\n  if (!clean) return false;\n  const hasHanzi = /[\\u4E00-\\u9FFF]/.test(clean);\n  if (!hasHanzi) return false;\n  const kanaMatches = clean.match(/[\\u3040-\\u309F\\u30A0-\\u30FF]/g);\n  const kanaCount = kanaMatches ? kanaMatches.length : 0;\n  if (kanaCount === 0) return true;\n  const chineseSpecific = /[的了嗎們這為說個與將網頁免費線上什麼台灣中國简体繁體註冊登錄]/g;\n  const cnMatches = clean.match(chineseSpecific);\n  if (cnMatches && cnMatches.length >= 2 && kanaCount <= 2) return true;\n  return false;\n}\n\nfunction isChineseOrTaiwaneseResult(urlStr, titleHtml, snippetHtml) {\n  try {\n    const u = new URL(urlStr);\n    const host = u.hostname.toLowerCase();\n    if (/\\.(cn|tw|hk|mo)$/i.test(host)) return true;\n    if (/^(zh|zh-tw|zh-cn|zh-yue|zh-hant|zh-hans)\\./i.test(host)) return true;\n    if (\n      /(^|\\.)(baidu\\.com|zhihu\\.com|weibo\\.com|sina\\.com(\\.cn)?|sohu\\.com|163\\.com|qq\\.com|douban\\.com|csdn\\.net|cnblogs\\.com|jianshu\\.com|pixnet\\.net|udn\\.com|ettoday\\.net|ltn\\.com\\.tw|chinatimes\\.com|gamer\\.com\\.tw|mobile01\\.com|dcard\\.tw|sigure\\.tw|cloud\\.edu\\.tw|moedict\\.tw|bilibili\\.com|iqiyi\\.com|youku\\.com|xiaohongshu\\.com)$/i.test(\n        host\n      )\n    ) {\n      return true;\n    }\n    const pathAndQuery = (u.pathname + u.search).toLowerCase();\n    if (/\\/zh-(cn|tw|hk|hans|hant)(\\/|$)/i.test(pathAndQuery) || /[?&](hl|lang|locale)=zh/i.test(pathAndQuery)) {\n      return true;\n    }\n  } catch {\n    // ignore\n  }\n  return isChineseOrTaiwaneseText(`${titleHtml} ${snippetHtml}`);\n}\n\nfunction extractJsonAfterMarker(html, markerRegex) {\n  const match = html.match(markerRegex);\n  if (!match || match.index === undefined) return null;\n  const startIdx = match.index + match[0].length - 1;\n  let depth = 0;\n  let inString = false;\n  let escaped = false;\n  for (let i = startIdx; i < html.length; i++) {\n    const ch = html[i];\n    if (inString) {\n      if (escaped) {\n        escaped = false;\n      } else if (ch === \"\\\\\") {\n        escaped = true;\n      } else if (ch === '\"') {\n        inString = false;\n      }\n      continue;\n    }\n    if (ch === '\"') {\n      inString = true;\n    } else if (ch === \"{\") {\n      depth++;\n    } else if (ch === \"}\") {\n      depth--;\n      if (depth === 0) {\n        try {\n          return JSON.parse(html.slice(startIdx, i + 1));\n        } catch {\n          return null;\n        }\n      }\n    }\n  }\n  return null;\n}\n\nasync function searchYoutubeVideos(query, hl = \"ja\", continuation = \"\") {\n  const gl = hl === \"en\" ? \"US\" : \"JP\";\n  const controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), 9000);\n  try {\n    let data = null;\n    if (continuation) {\n      const resp = await fetch(\"https://www.youtube.com/youtubei/v1/search?prettyPrint=false\", {\n        method: \"POST\",\n        signal: controller.signal,\n        headers: {\n          \"Content-Type\": \"application/json\",\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": `${hl},en-US;q=0.8,en;q=0.6`,\n        },\n        body: JSON.stringify({\n          context: {\n            client: {\n              clientName: \"WEB\",\n              clientVersion: \"2.20261130.09.00\",\n              hl,\n              gl,\n            },\n          },\n          continuation,\n        }),\n      });\n      if (!resp.ok) return { videos: [], continuation: null };\n      data = await resp.json();\n    } else {\n      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}`;\n      const resp = await fetch(searchUrl, {\n        signal: controller.signal,\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": `${hl},en-US;q=0.8,en;q=0.6`,\n        },\n      });\n      const html = await resp.text();\n      data = extractJsonAfterMarker(html, /var ytInitialData\\s*=\\s*\\{/);\n    }\n    if (!data) return { videos: [], continuation: null };\n\n    const videos = [];\n    const shortsVideos = [];\n    const seen = new Set();\n    let nextToken = null;\n\n    const walk = (node) => {\n      if (!node || typeof node !== \"object\") return;\n      if (\n        !nextToken &&\n        node.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token &&\n        typeof node.continuationItemRenderer.continuationEndpoint.continuationCommand.token === \"string\"\n      ) {\n        nextToken = node.continuationItemRenderer.continuationEndpoint.continuationCommand.token;\n      }\n      if (node.videoRenderer && node.videoRenderer.videoId) {\n        const vr = node.videoRenderer;\n        if (!seen.has(vr.videoId)) {\n          seen.add(vr.videoId);\n          const isShort =\n            vr.navigationEndpoint?.commandMetadata?.webCommandMetadata?.webPageType === \"WEB_PAGE_TYPE_SHORTS\" ||\n            Boolean(vr.navigationEndpoint?.reelWatchEndpoint) ||\n            (Array.isArray(vr.thumbnailOverlays) &&\n              vr.thumbnailOverlays.some((o) => o?.thumbnailOverlayTimeStatusRenderer?.style === \"SHORTS\"));\n          const item = {\n            id: vr.videoId,\n            title: vr.title?.runs?.map((r) => r.text).join(\"\") || vr.title?.simpleText || \"\",\n            author:\n              vr.ownerText?.runs?.map((r) => r.text).join(\"\") ||\n              vr.longBylineText?.runs?.map((r) => r.text).join(\"\") ||\n              \"YouTube\",\n            duration: isShort ? \"Shorts\" : vr.lengthText?.simpleText || \"LIVE\",\n            views: vr.shortViewCountText?.simpleText || \"\",\n            published: vr.publishedTimeText?.simpleText || \"\",\n            thumbnail: isShort\n              ? `https://i.ytimg.com/vi/${vr.videoId}/oardefault.jpg`\n              : `https://i.ytimg.com/vi/${vr.videoId}/mqdefault.jpg`,\n            isShort,\n          };\n          if (isShort) shortsVideos.push(item);\n          else videos.push(item);\n        }\n      }\n      if (\n        node.lockupViewModel &&\n        node.lockupViewModel.contentId &&\n        node.lockupViewModel.contentType === \"LOCKUP_CONTENT_TYPE_VIDEO\"\n      ) {\n        const l = node.lockupViewModel;\n        const vid = l.contentId;\n        if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {\n          seen.add(vid);\n          const rows = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];\n          const author = rows[0]?.metadataParts?.[0]?.text?.content || \"YouTube\";\n          const views = rows[1]?.metadataParts?.[0]?.text?.content || \"\";\n          const published = rows[1]?.metadataParts?.[1]?.text?.content || \"\";\n          const badgeText =\n            l.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges?.[0]\n              ?.thumbnailBadgeViewModel?.text || \"\";\n          const tapCmd = l.rendererContext?.commandContext?.onTap?.innertubeCommand;\n          const isShort =\n            tapCmd?.commandMetadata?.webCommandMetadata?.webPageType === \"WEB_PAGE_TYPE_SHORTS\" ||\n            Boolean(tapCmd?.reelWatchEndpoint) ||\n            String(badgeText).toUpperCase() === \"SHORTS\";\n          const item = {\n            id: vid,\n            title: l.metadata?.lockupMetadataViewModel?.title?.content || \"\",\n            author,\n            duration: isShort ? \"Shorts\" : badgeText || \"動画\",\n            views,\n            published,\n            thumbnail: isShort\n              ? l.contentImage?.thumbnailViewModel?.image?.sources?.[0]?.url ||\n                `https://i.ytimg.com/vi/${vid}/oardefault.jpg`\n              : `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,\n            isShort,\n          };\n          if (isShort) shortsVideos.push(item);\n          else videos.push(item);\n        }\n      }\n      if (node.shortsLockupViewModel) {\n        const s = node.shortsLockupViewModel;\n        const vid =\n          s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||\n          (typeof s.entityId === \"string\" ? s.entityId.replace(/^shorts-shelf-item-/, \"\") : \"\");\n        if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {\n          seen.add(vid);\n          const thumbUrl =\n            s.thumbnailViewModel?.thumbnailViewModel?.image?.sources?.[0]?.url ||\n            s.onTap?.innertubeCommand?.reelWatchEndpoint?.thumbnail?.thumbnails?.[0]?.url ||\n            `https://i.ytimg.com/vi/${vid}/oardefault.jpg`;\n          shortsVideos.push({\n            id: vid,\n            title: s.overlayMetadata?.primaryText?.content || s.accessibilityText || \"YouTube Shorts\",\n            author: \"YouTube Shorts\",\n            duration: \"Shorts\",\n            views: s.overlayMetadata?.secondaryText?.content || \"\",\n            published: \"\",\n            thumbnail: thumbUrl,\n            isShort: true,\n          });\n        }\n      }\n      if (Array.isArray(node)) {\n        for (const item of node) walk(item);\n      } else {\n        for (const val of Object.values(node)) walk(val);\n      }\n    };\n\n    walk(data);\n    return { videos: [...videos, ...shortsVideos].slice(0, 36), continuation: nextToken };\n  } catch {\n    return { videos: [], continuation: null };\n  } finally {\n    clearTimeout(timer);\n  }\n}\n\nasync function fetchYoutubeVideoInfo(id) {\n  const controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), 9000);\n  try {\n    const [resp, shortsHead] = await Promise.all([\n      fetch(`https://www.youtube.com/watch?v=${id}&hl=ja&gl=JP`, {\n        signal: controller.signal,\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": \"ja,en-US;q=0.8,en;q=0.6\",\n        },\n      }),\n      fetch(`https://www.youtube.com/shorts/${id}`, {\n        method: \"HEAD\",\n        signal: controller.signal,\n        redirect: \"manual\",\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n        },\n      }).catch(() => null),\n    ]);\n    const isShort = Boolean(shortsHead && shortsHead.status === 200);\n    const html = await resp.text();\n    const playerResp = extractJsonAfterMarker(html, /var ytInitialPlayerResponse\\s*=\\s*\\{/);\n    const initialData = extractJsonAfterMarker(html, /var ytInitialData\\s*=\\s*\\{/);\n\n    const details = playerResp?.videoDetails || {};\n    const playability = playerResp?.playabilityStatus || {};\n\n    const relatedVideos = [];\n    const seen = new Set([id]);\n\n    if (initialData) {\n      const walk = (node) => {\n        if (!node || typeof node !== \"object\") return;\n        if (node.compactVideoRenderer && node.compactVideoRenderer.videoId) {\n          const c = node.compactVideoRenderer;\n          if (!seen.has(c.videoId)) {\n            seen.add(c.videoId);\n            const cShort =\n              c.navigationEndpoint?.commandMetadata?.webCommandMetadata?.webPageType === \"WEB_PAGE_TYPE_SHORTS\" ||\n              Boolean(c.navigationEndpoint?.reelWatchEndpoint);\n            relatedVideos.push({\n              id: c.videoId,\n              title: c.title?.simpleText || c.title?.runs?.map((r) => r.text).join(\"\") || \"\",\n              author: c.longBylineText?.runs?.[0]?.text || c.shortBylineText?.runs?.[0]?.text || \"YouTube\",\n              duration: cShort ? \"Shorts\" : c.lengthText?.simpleText || \"LIVE\",\n              views: c.shortViewCountText?.simpleText || \"\",\n              published: c.publishedTimeText?.simpleText || \"\",\n              thumbnail: cShort\n                ? `https://i.ytimg.com/vi/${c.videoId}/oardefault.jpg`\n                : `https://i.ytimg.com/vi/${c.videoId}/mqdefault.jpg`,\n              isShort: cShort,\n            });\n          }\n        }\n        if (\n          node.lockupViewModel &&\n          node.lockupViewModel.contentId &&\n          node.lockupViewModel.contentType === \"LOCKUP_CONTENT_TYPE_VIDEO\"\n        ) {\n          const l = node.lockupViewModel;\n          const vid = l.contentId;\n          if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {\n            seen.add(vid);\n            const rows = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];\n            const author = rows[0]?.metadataParts?.[0]?.text?.content || \"YouTube\";\n            const views = rows[1]?.metadataParts?.[0]?.text?.content || \"\";\n            const published = rows[1]?.metadataParts?.[1]?.text?.content || \"\";\n            const badgeText =\n              l.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges?.[0]\n                ?.thumbnailBadgeViewModel?.text || \"\";\n            const tapCmd = l.rendererContext?.commandContext?.onTap?.innertubeCommand;\n            const lShort =\n              tapCmd?.commandMetadata?.webCommandMetadata?.webPageType === \"WEB_PAGE_TYPE_SHORTS\" ||\n              Boolean(tapCmd?.reelWatchEndpoint) ||\n              String(badgeText).toUpperCase() === \"SHORTS\";\n            relatedVideos.push({\n              id: vid,\n              title: l.metadata?.lockupMetadataViewModel?.title?.content || \"\",\n              author,\n              duration: lShort ? \"Shorts\" : badgeText || \"動画\",\n              views,\n              published,\n              thumbnail: lShort\n                ? l.contentImage?.thumbnailViewModel?.image?.sources?.[0]?.url ||\n                  `https://i.ytimg.com/vi/${vid}/oardefault.jpg`\n                : `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,\n              isShort: lShort,\n            });\n          }\n        }\n        if (node.shortsLockupViewModel) {\n          const s = node.shortsLockupViewModel;\n          const vid =\n            s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||\n            (typeof s.entityId === \"string\" ? s.entityId.replace(/^shorts-shelf-item-/, \"\") : \"\");\n          if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {\n            seen.add(vid);\n            const thumbUrl =\n              s.thumbnailViewModel?.thumbnailViewModel?.image?.sources?.[0]?.url ||\n              s.onTap?.innertubeCommand?.reelWatchEndpoint?.thumbnail?.thumbnails?.[0]?.url ||\n              `https://i.ytimg.com/vi/${vid}/oardefault.jpg`;\n            relatedVideos.push({\n              id: vid,\n              title: s.overlayMetadata?.primaryText?.content || s.accessibilityText || \"YouTube Shorts\",\n              author: \"YouTube Shorts\",\n              duration: \"Shorts\",\n              views: s.overlayMetadata?.secondaryText?.content || \"\",\n              published: \"\",\n              thumbnail: thumbUrl,\n              isShort: true,\n            });\n          }\n        }\n        if (Array.isArray(node)) {\n          for (const item of node) walk(item);\n        } else {\n          for (const val of Object.values(node)) walk(val);\n        }\n      };\n      walk(initialData);\n    }\n\n    return {\n      id,\n      title: details.title || \"\",\n      author: details.author || \"\",\n      views: details.viewCount || \"\",\n      isLive: Boolean(details.isLiveContent),\n      isShort,\n      description: details.shortDescription || \"\",\n      playabilityStatus: playability.status || \"OK\",\n      reason: playability.reason || \"\",\n      relatedVideos: relatedVideos.slice(0, 16),\n    };\n  } finally {\n    clearTimeout(timer);\n  }\n}\n\nasync function fetchYoutubeStreams(id) {\n  const controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), 9000);\n  try {\n    const resp = await fetch(\"https://www.youtube.com/youtubei/v1/player?prettyPrint=false\", {\n      method: \"POST\",\n      signal: controller.signal,\n      headers: {\n        \"Content-Type\": \"application/json\",\n        \"User-Agent\": ANDROID_VR_UA,\n        \"Accept-Language\": \"ja,en-US;q=0.8,en;q=0.6\",\n      },\n      body: JSON.stringify({\n        videoId: id,\n        context: {\n          client: {\n            clientName: \"ANDROID_VR\",\n            clientVersion: \"1.57.29\",\n            androidSdkVersion: 32,\n            hl: \"ja\",\n            gl: \"JP\",\n          },\n        },\n        contentCheckOk: true,\n        racyCheckOk: true,\n      }),\n    });\n    const data = await resp.json();\n    const streamingData = data?.streamingData;\n    let status = data?.playabilityStatus?.status || \"UNAVAILABLE\";\n    let reason = data?.playabilityStatus?.reason || \"\";\n\n    const extractProgressive = (sd) => {\n      if (!sd || !Array.isArray(sd.formats)) return [];\n      return sd.formats\n        .filter((f) => f && typeof f.url === \"string\" && String(f.mimeType || \"\").includes(\"video/mp4\"))\n        .map((f) => ({\n          itag: Number(f.itag || 0),\n          quality: String(f.qualityLabel || (f.height ? `${f.height}p` : \"MP4\")),\n          width: typeof f.width === \"number\" ? f.width : undefined,\n          height: typeof f.height === \"number\" ? f.height : undefined,\n          mimeType: String(f.mimeType || \"video/mp4\").split(\";\")[0],\n          url: String(f.url),\n        }))\n        .sort((a, b) => (b.height || 0) - (a.height || 0));\n    };\n\n    let progressive = extractProgressive(streamingData);\n    let hlsManifestUrl = typeof streamingData?.hlsManifestUrl === \"string\" ? streamingData.hlsManifestUrl : null;\n\n    if (progressive.length === 0 && !hlsManifestUrl) {\n      const watchResp = await fetch(`https://www.youtube.com/watch?v=${id}&hl=ja&gl=JP`, {\n        signal: controller.signal,\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": \"ja,en-US;q=0.8,en;q=0.6\",\n        },\n      });\n      const html = await watchResp.text();\n      const playerResp = extractJsonAfterMarker(html, /var ytInitialPlayerResponse\\s*=\\s*\\{/);\n      if (playerResp?.streamingData) {\n        progressive = extractProgressive(playerResp.streamingData);\n        hlsManifestUrl =\n          typeof playerResp.streamingData.hlsManifestUrl === \"string\"\n            ? playerResp.streamingData.hlsManifestUrl\n            : null;\n        if (progressive.length > 0 || hlsManifestUrl) {\n          status = playerResp?.playabilityStatus?.status || \"OK\";\n          reason = playerResp?.playabilityStatus?.reason || \"\";\n        }\n      }\n    }\n\n    return {\n      ok: progressive.length > 0 || Boolean(hlsManifestUrl),\n      id,\n      status,\n      reason,\n      progressive,\n      hlsManifestUrl,\n    };\n  } catch {\n    return {\n      ok: false,\n      id,\n      status: \"ERROR\",\n      reason: \"Failed to fetch ad-free stream\",\n      progressive: [],\n      hlsManifestUrl: null,\n    };\n  } finally {\n    clearTimeout(timer);\n  }\n}\n\nasync function fetchYahooWebResults(query, start, hl) {\n  try {\n    const b = Math.max(1, start + 1);\n    const localeParams = hl === \"en\" ? \"\" : \"&fl=1\";\n    const resp = await fetch(\n      `https://search.yahoo.co.jp/search?p=${encodeURIComponent(query)}&ei=UTF-8${localeParams}&b=${b}`,\n      {\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": hl === \"en\" ? \"en-US,en;q=0.9\" : \"ja-JP,ja;q=0.9,en;q=0.3\",\n        },\n      }\n    );\n    const html = await resp.text();\n    const nextMatch = html.match(/<script id=\"__NEXT_DATA__\"[^>]*>([\\s\\S]*?)<\\/script>/);\n    if (!nextMatch) return { results: [], related: [], elapsed: \"0.24\" };\n\n    const json = JSON.parse(nextMatch[1]);\n    const pd = json?.props?.pageProps?.initialProps?.pageData || {};\n    const algos = Array.isArray(pd.algos) ? pd.algos : [];\n    const filterCn = shouldFilterChineseSites(query, hl);\n\n    const results = algos\n      .filter((a) => a && a.url && a.title)\n      .filter((a) => !filterCn || !isChineseOrTaiwaneseResult(a.url, a.title, a.description || \"\"))\n      .map((a) => {\n        const sitelinks = [];\n        if (Array.isArray(a.megaSiteSubLinks)) {\n          for (const sl of a.megaSiteSubLinks.slice(0, 4)) {\n            if (sl?.title && sl?.url) {\n              sitelinks.push({ title: decodeHtmlEntities(sl.title), url: sl.url });\n            }\n          }\n        }\n        const rawBreadcrumbs = Array.isArray(a.visibleUrlLineBreadcrumbs)\n          ? a.visibleUrlLineBreadcrumbs.map((x) => decodeHtmlEntities(String(x))).join(\" › \")\n          : a.citeString || getDomainName(a.url);\n        return {\n          titleHtml: sanitizeAllowedSnippetHtml(a.title),\n          url: a.url,\n          displayUrl: rawBreadcrumbs || getDomainName(a.url),\n          siteName: decodeHtmlEntities(a.siteName || getDomainName(a.url)),\n          favicon:\n            a.faviconImageData ||\n            `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(getDomainName(a.url))}`,\n          snippetHtml: sanitizeAllowedSnippetHtml(a.description || \"\"),\n          sitelinks,\n        };\n      });\n\n    const related = [];\n    const rs = pd.unit?.northOrSouth?.rs;\n    if (Array.isArray(rs)) {\n      for (const r of rs.slice(0, 8)) {\n        if (r?.text && (!filterCn || !isChineseOrTaiwaneseText(r.text))) {\n          related.push(r.text);\n        }\n      }\n    }\n\n    return { results, related, elapsed: pd.pager?.olat || \"0.28\" };\n  } catch {\n    return { results: [], related: [], elapsed: \"0.31\" };\n  }\n}\n\nasync function fetchBingWebFallback(query, start, hl) {\n  try {\n    const first = Math.max(1, start + 1);\n    const mkt = hl === \"en\" ? \"en-US\" : \"ja-JP\";\n    const localeQ = hl === \"en\" ? \"&setlang=en&cc=US\" : \"&setlang=ja&cc=JP\";\n    const resp = await fetch(\n      `https://www.bing.com/search?q=${encodeURIComponent(query)}&first=${first}&mkt=${mkt}${localeQ}`,\n      {\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": hl === \"en\" ? \"en-US,en;q=0.9\" : \"ja-JP,ja;q=0.9\",\n          Cookie: hl === \"en\" ? \"SRCHHPGUSR=SRCHLANG=en&CC=US\" : \"SRCHHPGUSR=SRCHLANG=ja&CC=JP\",\n        },\n      }\n    );\n    const html = await resp.text();\n    const filterCn = shouldFilterChineseSites(query, hl);\n    const results = [];\n    const blocks = html.split(/<li class=\"b_algo\"/i).slice(1, 14);\n    for (const block of blocks) {\n      const linkMatch = block.match(/<h2[^>]*>[\\s\\S]*?<a[^>]*href=\"([^\"]+)\"[^>]*>([\\s\\S]*?)<\\/a>/i);\n      if (!linkMatch) continue;\n      let href = decodeHtmlEntities(linkMatch[1]);\n      if (href.includes(\"/ck/a\") && href.includes(\"u=a1\")) {\n        try {\n          const uParam = new URL(href, \"https://www.bing.com\").searchParams.get(\"u\");\n          if (uParam && uParam.startsWith(\"a1\")) {\n            const decoded = decodeBase64Utf8(uParam.slice(2));\n            if (/^https?:\\/\\//i.test(decoded)) href = decoded;\n          }\n        } catch {}\n      }\n      if (!/^https?:\\/\\//i.test(href)) continue;\n      const rawTitle = linkMatch[2].replace(/<[^>]+>/g, \"\");\n      const capMatch = block.match(/<div class=\"b_caption\"[^>]*>([\\s\\S]*?)<\\/li>/i);\n      const pMatch = (capMatch ? capMatch[1] : block).match(/<p[^>]*>([\\s\\S]*?)<\\/p>/i);\n      const snippet = pMatch ? pMatch[1].replace(/<(?!\\/?(?:b|strong|em)\\b)[^>]+>/gi, \"\") : \"\";\n      if (filterCn && isChineseOrTaiwaneseResult(href, rawTitle, snippet)) continue;\n      const domain = getDomainName(href);\n      results.push({\n        titleHtml: escapeHtml(decodeHtmlEntities(rawTitle)),\n        url: href,\n        displayUrl: href.replace(/^https?:\\/\\//, \"\").slice(0, 70),\n        siteName: domain,\n        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(domain)}`,\n        snippetHtml: sanitizeAllowedSnippetHtml(snippet),\n      });\n    }\n    return results;\n  } catch {\n    return [];\n  }\n}\n\nasync function fetchDuckDuckGoFallback(query, hl) {\n  try {\n    const kl = hl === \"en\" ? \"us-en\" : \"jp-jp\";\n    const resp = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}&kl=${kl}`, {\n      headers: {\n        \"User-Agent\": MODERN_CHROME_UA,\n        Accept: \"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8\",\n        \"Accept-Language\": hl === \"en\" ? \"en-US,en;q=0.9\" : \"ja-JP,ja;q=0.9\",\n      },\n    });\n    if (resp.status !== 200) return [];\n    const html = await resp.text();\n    const filterCn = shouldFilterChineseSites(query, hl);\n    const results = [];\n    const blocks = html.split(/class=\"result results_links/i).slice(1, 14);\n    for (const block of blocks) {\n      if (block.includes(\"result--ad\")) continue;\n      const aMatch = block.match(/class=\"result__a\"[^>]*href=\"([^\"]+)\"[^>]*>([\\s\\S]*?)<\\/a>/i);\n      if (!aMatch) continue;\n      let href = decodeHtmlEntities(aMatch[1]);\n      if (href.startsWith(\"//\")) href = \"https:\" + href;\n      try {\n        const u = new URL(href);\n        const uddg = u.searchParams.get(\"uddg\");\n        if (uddg && /^https?:\\/\\//i.test(uddg)) href = uddg;\n      } catch {}\n      if (!/^https?:\\/\\//i.test(href) || href.includes(\"duckduckgo.com/y.js\")) continue;\n      const rawTitle = aMatch[2].replace(/<[^>]+>/g, \"\");\n      const snipMatch = block.match(/class=\"result__snippet\"[^>]*>([\\s\\S]*?)<\\/a>/i);\n      const snippet = snipMatch ? snipMatch[1].replace(/<(?!\\/?(?:b|strong|em)\\b)[^>]+>/gi, \"\") : \"\";\n      if (filterCn && isChineseOrTaiwaneseResult(href, rawTitle, snippet)) continue;\n      const domain = getDomainName(href);\n      results.push({\n        titleHtml: escapeHtml(decodeHtmlEntities(rawTitle)),\n        url: href,\n        displayUrl: href.replace(/^https?:\\/\\//, \"\").slice(0, 70),\n        siteName: domain,\n        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(domain)}`,\n        snippetHtml: sanitizeAllowedSnippetHtml(snippet),\n      });\n    }\n    return results;\n  } catch {\n    return [];\n  }\n}\n\nasync function fetchYahooImages(query, start, hl) {\n  try {\n    const b = Math.max(1, start + 1);\n    const resp = await fetch(\n      `https://search.yahoo.co.jp/image/search?p=${encodeURIComponent(query)}&ei=UTF-8&b=${b}`,\n      {\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": hl === \"en\" ? \"en-US,en;q=0.9\" : \"ja-JP,ja;q=0.9,en;q=0.3\",\n        },\n      }\n    );\n    const html = await resp.text();\n    const nextMatch = html.match(/<script id=\"__NEXT_DATA__\"[^>]*>([\\s\\S]*?)<\\/script>/);\n    if (!nextMatch) return [];\n\n    const json = JSON.parse(nextMatch[1]);\n    const algos = json?.props?.initialProps?.pageProps?.algos;\n    if (!Array.isArray(algos)) return [];\n\n    const filterCn = shouldFilterChineseSites(query, hl);\n    const items = [];\n    const seen = new Set();\n\n    for (const a of algos) {\n      const turl = a?.thumbnail?.url || a?.imageSrc || a?.main?.url || \"\";\n      const murl = a?.original?.url || a?.main?.url || a?.imageSrc || turl;\n      const purl = a?.refererUrl || a?.shareUrl || murl;\n      const title = decodeHtmlEntities(a?.title || query);\n      if (!turl || !purl || seen.has(turl)) continue;\n      if (filterCn && isChineseOrTaiwaneseResult(purl, title, \"\")) continue;\n      seen.add(turl);\n      items.push({\n        murl,\n        turl,\n        purl,\n        title,\n        domain: a?.refererDomain || getDomainName(purl),\n      });\n    }\n    return items.slice(0, 36);\n  } catch {\n    return [];\n  }\n}\n\nasync function fetchImageBatch(query, start, hl) {\n  const [p1, p2] = await Promise.all([\n    fetchYahooImages(query, start, hl),\n    fetchYahooImages(query, start + 20, hl),\n  ]);\n  const combined = [];\n  const seen = new Set();\n  for (const item of [...p1, ...p2]) {\n    const key = item.turl || item.murl;\n    if (key && !seen.has(key)) {\n      seen.add(key);\n      combined.push(item);\n    }\n  }\n  if (combined.length === 0) {\n    return await fetchBingImages(query, start, hl);\n  }\n  return combined;\n}\n\nasync function fetchBingImages(query, start, hl) {\n  try {\n    const first = Math.max(1, start + 1);\n    const mkt = hl === \"en\" ? \"en-US\" : \"ja-JP\";\n    const localeQ = hl === \"en\" ? \"&setlang=en&cc=US\" : \"&setlang=ja&cc=JP\";\n    const resp = await fetch(\n      `https://www.bing.com/images/async?q=${encodeURIComponent(query)}&first=${first}&count=40&mkt=${mkt}${localeQ}`,\n      {\n        headers: {\n          \"User-Agent\": MODERN_CHROME_UA,\n          \"Accept-Language\": hl === \"en\" ? \"en-US,en;q=0.9\" : \"ja-JP,ja;q=0.9\",\n          Cookie: hl === \"en\" ? \"SRCHHPGUSR=SRCHLANG=en&CC=US\" : \"SRCHHPGUSR=SRCHLANG=ja&CC=JP\",\n        },\n      }\n    );\n    const html = await resp.text();\n    const filterCn = shouldFilterChineseSites(query, hl);\n    const items = [];\n    const seen = new Set();\n    const matches = html.matchAll(/m=\"([^\"]*murl[^\"]*)\"/g);\n    for (const m of matches) {\n      try {\n        const json = JSON.parse(decodeHtmlEntities(m[1]));\n        if (json.murl && json.purl && !seen.has(json.murl)) {\n          const title = json.t || query;\n          if (filterCn && isChineseOrTaiwaneseResult(json.purl, title, \"\")) continue;\n          seen.add(json.murl);\n          items.push({\n            murl: json.murl,\n            turl: json.turl || json.murl,\n            purl: json.purl,\n            title,\n            domain: getDomainName(json.purl),\n          });\n        }\n      } catch {}\n    }\n    return items.slice(0, 36);\n  } catch {\n    return [];\n  }\n}\n\nasync function fetchGoogleNewsRss(query, hl) {\n  try {\n    const gl = hl === \"en\" ? \"US\" : \"JP\";\n    const ceid = hl === \"en\" ? \"US:en\" : \"JP:ja\";\n    const resp = await fetch(\n      `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`,\n      { headers: { \"User-Agent\": MODERN_CHROME_UA } }\n    );\n    const xml = await resp.text();\n    const items = [];\n    const itemMatches = xml.matchAll(/<item>([\\s\\S]*?)<\\/item>/g);\n    for (const m of itemMatches) {\n      const block = m[1];\n      const title = decodeHtmlEntities((block.match(/<title>([\\s\\S]*?)<\\/title>/) || [])[1] || \"\");\n      const link = decodeHtmlEntities((block.match(/<link>([\\s\\S]*?)<\\/link>/) || [])[1] || \"\");\n      const pubDate = decodeHtmlEntities((block.match(/<pubDate>([\\s\\S]*?)<\\/pubDate>/) || [])[1] || \"\");\n      const source = decodeHtmlEntities((block.match(/<source[^>]*>([\\s\\S]*?)<\\/source>/) || [])[1] || \"Google News\");\n      if (title && link) {\n        items.push({ title, url: link, source, pubDate });\n      }\n      if (items.length >= 20) break;\n    }\n    return items;\n  } catch {\n    return [];\n  }\n}\n\nasync function fetchWikipediaSummary(query, hl) {\n  try {\n    const lang = hl === \"en\" ? \"en\" : \"ja\";\n    const cleanQ = query.trim().split(/\\s+/).slice(0, 3).join(\" \");\n    const resp = await fetch(\n      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanQ)}`,\n      { headers: { \"User-Agent\": \"FoxTabBrowser/1.0\" } }\n    );\n    if (!resp.ok) return null;\n    const data = await resp.json();\n    if (!data?.extract || data.type === \"disambiguation\") return null;\n    return {\n      title: data.title,\n      description: data.description || \"\",\n      extract: data.extract,\n      thumbnail: data.thumbnail?.source,\n      url: data.content_urls?.desktop?.page || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,\n    };\n  } catch {\n    return null;\n  }\n}\n\nasync function fetchWikipediaSearchFallback(query, hl) {\n  try {\n    const lang = hl === \"en\" ? \"en\" : \"ja\";\n    const resp = await fetch(\n      `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=6&format=json`,\n      { headers: { \"User-Agent\": \"FoxTabBrowser/1.0\" } }\n    );\n    if (!resp.ok) return [];\n    const data = await resp.json();\n    const list = data?.query?.search || [];\n    return list.map((item) => {\n      const pageUrl = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(String(item.title || \"\").replace(/ /g, \"_\"))}`;\n      return {\n        titleHtml: escapeHtml(`${item.title} - Wikipedia`),\n        url: pageUrl,\n        displayUrl: `${lang}.wikipedia.org › wiki › ${item.title}`,\n        siteName: \"Wikipedia\",\n        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${lang}.wikipedia.org`,\n        snippetHtml: sanitizeAllowedSnippetHtml(item.snippet || \"\"),\n      };\n    });\n  } catch {\n    return [];\n  }\n}\n\nconst GOOGLE_WORDMARK_SVG = `<svg height=\"30\" viewBox=\"0 0 92 30\" width=\"92\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"Google\">\n  <path d=\"M11.7 13.7v3.4h8.1c-.2 1.9-.9 3.3-1.8 4.2-1.2 1.2-3 2.5-6.3 2.5-5.1 0-9.1-4.1-9.1-9.2s4-9.2 9.1-9.2c2.7 0 4.7 1.1 6.2 2.4l2.4-2.4C18.2 3.4 15.4 2 11.7 2 5.2 2 0 7.2 0 13.8s5.2 11.8 11.7 11.8c3.4 0 6-1.1 8-3.2 2.1-2.1 2.8-5 2.8-7.4 0-.7-.1-1.3-.2-1.9H11.7z\" fill=\"#4285F4\"/>\n  <path d=\"M31.6 9.8c-4.3 0-7.8 3.3-7.8 7.8s3.5 7.8 7.8 7.8 7.8-3.3 7.8-7.8-3.5-7.8-7.8-7.8zm0 12.5c-2.4 0-4.4-2-4.4-4.7s2-4.7 4.4-4.7 4.4 2 4.4 4.7-2 4.7-4.4 4.7z\" fill=\"#EA4335\"/>\n  <path d=\"M48.7 9.8c-4.3 0-7.8 3.3-7.8 7.8s3.5 7.8 7.8 7.8 7.8-3.3 7.8-7.8-3.5-7.8-7.8-7.8zm0 12.5c-2.4 0-4.4-2-4.4-4.7s2-4.7 4.4-4.7 4.4 2 4.4 4.7-2 4.7-4.4 4.7z\" fill=\"#FBBC05\"/>\n  <path d=\"M69.9 10.3h-3.2v1.3h-.1c-.8-.9-2.2-1.7-4-1.7-3.8 0-7.2 3.3-7.2 7.8s3.4 7.8 7.2 7.8c1.8 0 3.2-.8 4-1.7h.1v1.1c0 3-1.6 4.6-4.1 4.6-2.1 0-3.4-1.5-3.9-2.7l-3 1.2c.9 2.1 3.1 4.6 6.9 4.6 4 0 7.4-2.4 7.4-8.1V10.3h-.1zm-6.9 12c-2.4 0-4.3-2-4.3-4.6s1.9-4.7 4.3-4.7 4.1 2 4.1 4.7-1.8 4.6-4.1 4.6z\" fill=\"#4285F4\"/>\n  <path d=\"M75.8 2.8h-3.4v22.2h3.4V2.8z\" fill=\"#34A853\"/>\n  <path d=\"M84.6 22.3c-1.7 0-3-.8-3.8-2.3l10.4-4.3-.4-.9c-.6-1.7-2.6-4.9-6.6-4.9-4 0-7.3 3.1-7.3 7.8 0 4.4 3.3 7.8 7.7 7.8 3.6 0 5.6-2.2 6.5-3.4l-2.6-1.8c-.9 1.3-2 2-3.9 2zm-.3-9.5c1.4 0 2.6.7 3 1.7l-7.1 3c-.1-2.9 2.3-4.7 4.1-4.7z\" fill=\"#EA4335\"/>\n</svg>`;\n\nfunction renderGoogleHomeHtml(targetUrl, workerOrigin) {\n  const hl = targetUrl.searchParams.get(\"hl\") || \"ja\";\n  const origin = targetUrl.origin;\n  const suggestEndpoint = `${workerOrigin}/google-suggest`;\n  return `<!DOCTYPE html>\n<html lang=\"${escapeHtml(hl)}\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <title>Google</title>\n  <style>\n    * { box-sizing: border-box; }\n    body {\n      margin: 0;\n      min-height: 100vh;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n      background: #ffffff;\n      color: #202124;\n      font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Hiragino Sans\", \"Noto Sans JP\", Arial, sans-serif;\n      padding: 24px;\n    }\n    .g-home-logo { margin-bottom: 28px; transform: scale(2.2); transform-origin: center; }\n    .g-home-wrap { position: relative; width: 100%; max-width: 584px; margin-top: 12px; }\n    .g-home-form {\n      display: flex;\n      align-items: center;\n      height: 48px;\n      border: 1px solid #dfe1e5;\n      border-radius: 24px;\n      padding: 0 16px;\n      background: #fff;\n      box-shadow: 0 1px 6px rgba(32, 33, 36, 0.08);\n    }\n    .g-home-form:hover, .g-home-form:focus-within {\n      box-shadow: 0 2px 10px rgba(32, 33, 36, 0.16);\n      border-color: transparent;\n    }\n    .g-home-input {\n      flex: 1;\n      border: none;\n      outline: none;\n      font-size: 16px;\n      color: #202124;\n      margin-left: 10px;\n      min-width: 0;\n    }\n    .g-home-actions {\n      display: flex;\n      justify-content: center;\n      gap: 12px;\n      margin-top: 24px;\n    }\n    .g-home-btn {\n      background: #f8f9fa;\n      border: 1px solid #f8f9fa;\n      border-radius: 4px;\n      color: #3c4043;\n      font-size: 14px;\n      padding: 9px 18px;\n      cursor: pointer;\n    }\n    .g-home-btn:hover { border-color: #dadce0; box-shadow: 0 1px 1px rgba(0,0,0,0.1); }\n    .g-home-btn-ai {\n      background: #e8f0fe;\n      border-color: #d2e3fc;\n      color: #1967d2;\n      font-weight: 500;\n    }\n    .g-home-btn-ai:hover {\n      background: #d2e3fc;\n      border-color: #aecbfa;\n    }\n    .g-suggest-box {\n      display: none;\n      position: absolute;\n      top: 52px;\n      left: 0;\n      right: 0;\n      background: #fff;\n      border: 1px solid #dfe1e5;\n      border-radius: 18px;\n      box-shadow: 0 6px 18px rgba(32, 33, 36, 0.18);\n      padding: 8px 0;\n      z-index: 60;\n    }\n    .g-suggest-item { padding: 9px 18px; font-size: 14px; cursor: pointer; }\n    .g-suggest-item:hover { background: #f1f3f4; }\n  </style>\n</head>\n<body>\n  <div class=\"g-home-logo\">${GOOGLE_WORDMARK_SVG}</div>\n  <div class=\"g-home-wrap\">\n    <form action=\"${escapeHtml(`${origin}/search`)}\" method=\"GET\" class=\"g-home-form\" id=\"g-home-form\">\n      <input type=\"hidden\" name=\"hl\" value=\"${escapeHtml(hl)}\" />\n      <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#9aa0a6\" stroke-width=\"2\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n      <input type=\"text\" name=\"q\" id=\"g-home-input\" class=\"g-home-input\" autocomplete=\"off\" autofocus placeholder=\"${hl === \"en\" ? \"Search Google...\" : \"Google で検索...\"}\" />\n    </form>\n    <div class=\"g-suggest-box\" id=\"g-suggest-box\"></div>\n    <div class=\"g-home-actions\">\n      <button type=\"submit\" form=\"g-home-form\" class=\"g-home-btn\">${hl === \"en\" ? \"Google Search\" : \"Google 検索\"}</button>\n      <button type=\"button\" id=\"g-home-aim-btn\" class=\"g-home-btn g-home-btn-ai\">${hl === \"en\" ? \"✨ AI Mode\" : \"✨ AI モード\"}</button>\n    </div>\n  </div>\n  <script>\n    (function() {\n      var realParentRef = window.parent;\n      var input = document.getElementById(\"g-home-input\");\n      var suggestBox = document.getElementById(\"g-suggest-box\");\n      var aimBtn = document.getElementById(\"g-home-aim-btn\");\n      var origin = ${JSON.stringify(origin)};\n      var hl = ${JSON.stringify(hl)};\n      var suggestEndpoint = ${JSON.stringify(suggestEndpoint)};\n      var debounceTimer = null;\n      if (aimBtn && input) {\n        aimBtn.addEventListener(\"click\", function() {\n          var val = input.value.trim();\n          if (!val) {\n            input.focus();\n            return;\n          }\n          var url = origin + \"/search?q=\" + encodeURIComponent(val) + \"&hl=\" + encodeURIComponent(hl) + \"&udm=50\";\n          realParentRef.postMessage({ type: \"IFRAME_NAVIGATE\", url: url }, \"*\");\n        });\n      }\n      if (input && suggestBox) {\n        input.addEventListener(\"input\", function() {\n          var val = input.value.trim();\n          if (debounceTimer) clearTimeout(debounceTimer);\n          if (!val) { suggestBox.style.display = \"none\"; return; }\n          debounceTimer = setTimeout(function() {\n            fetch(suggestEndpoint + \"?q=\" + encodeURIComponent(val) + \"&hl=\" + encodeURIComponent(hl))\n              .then(function(r) { return r.json(); })\n              .then(function(list) {\n                if (!Array.isArray(list) || list.length === 0) { suggestBox.style.display = \"none\"; return; }\n                suggestBox.innerHTML = \"\";\n                list.forEach(function(item) {\n                  var div = document.createElement(\"div\");\n                  div.className = \"g-suggest-item\";\n                  div.textContent = item;\n                  div.addEventListener(\"mousedown\", function(ev) {\n                    ev.preventDefault();\n                    var url = origin + \"/search?q=\" + encodeURIComponent(item) + \"&hl=\" + encodeURIComponent(hl);\n                    realParentRef.postMessage({ type: \"IFRAME_NAVIGATE\", url: url }, \"*\");\n                  });\n                  suggestBox.appendChild(div);\n                });\n                suggestBox.style.display = \"block\";\n              })\n              .catch(function() {});\n          }, 180);\n        });\n        input.addEventListener(\"blur\", function() {\n          setTimeout(function() { suggestBox.style.display = \"none\"; }, 150);\n        });\n      }\n    })();\n  </script>\n</body>\n</html>`;\n}\n\nasync function renderModernGoogleSearchHtml(targetUrl, workerOrigin) {\n  const q = (targetUrl.searchParams.get(\"q\") || \"\").trim();\n  const hl = targetUrl.searchParams.get(\"hl\") || \"ja\";\n  const start = Math.max(0, parseInt(targetUrl.searchParams.get(\"start\") || \"0\", 10) || 0);\n  const rawTbm = targetUrl.searchParams.get(\"tbm\") || \"\";\n  const rawUdm = targetUrl.searchParams.get(\"udm\") || \"\";\n  const mode =\n    rawTbm === \"aim\" || rawUdm === \"50\"\n      ? \"aim\"\n      : rawTbm === \"isch\" || rawUdm === \"2\"\n      ? \"isch\"\n      : rawTbm === \"vid\" || rawUdm === \"7\"\n      ? \"vid\"\n      : rawTbm === \"nws\" || rawUdm === \"12\"\n      ? \"nws\"\n      : \"all\";\n\n  const origin = targetUrl.origin;\n  const suggestEndpoint = `${workerOrigin}/google-suggest`;\n  const aiEndpoint = `${workerOrigin}/ai-mode`;\n  const moreEndpoint = `${workerOrigin}/google-more`;\n\n  let webResults = [];\n  let related = [];\n  let elapsed = \"0.26\";\n  let wiki = null;\n  let imageResults = [];\n  let videoResults = [];\n  let videoContinuation = null;\n  let newsResults = [];\n\n  if (mode === \"aim\") {\n    // AI Mode fetches dynamically from /ai-mode on the client side\n  } else if (mode === \"isch\") {\n    imageResults = await fetchImageBatch(q, start, hl);\n  } else if (mode === \"vid\") {\n    const vidData = await searchYoutubeVideos(q, hl);\n    videoResults = vidData.videos;\n    videoContinuation = vidData.continuation;\n  } else if (mode === \"nws\") {\n    newsResults = await fetchGoogleNewsRss(q, hl);\n  } else {\n    const [yahooData, wikiData] = await Promise.all([\n      fetchYahooWebResults(q, start, hl),\n      start === 0 ? fetchWikipediaSummary(q, hl) : Promise.resolve(null),\n    ]);\n    webResults = [...yahooData.results];\n    related = yahooData.related;\n    elapsed = yahooData.elapsed;\n    wiki = wikiData;\n\n    if (webResults.length < 3) {\n      const [bingFallback, ddgFallback] = await Promise.all([\n        fetchBingWebFallback(q, start, hl),\n        fetchDuckDuckGoFallback(q, hl),\n      ]);\n      const existing = new Set(webResults.map((r) => r.url));\n      for (const item of [...bingFallback, ...ddgFallback]) {\n        if (!existing.has(item.url)) {\n          webResults.push(item);\n          existing.add(item.url);\n        }\n      }\n      if (webResults.length === 0) {\n        webResults = await fetchWikipediaSearchFallback(q, hl);\n      }\n    }\n  }\n\n  const makeTabUrl = (tabMode) => {\n    const u = new URL(`${origin}/search`);\n    u.searchParams.set(\"q\", q);\n    u.searchParams.set(\"hl\", hl);\n    if (tabMode === \"aim\") {\n      u.searchParams.set(\"udm\", \"50\");\n    } else if (tabMode !== \"all\") {\n      u.searchParams.set(\"tbm\", tabMode);\n    }\n    return u.toString();\n  };\n\n  const makePageUrl = (pageIdx) => {\n    const u = new URL(`${origin}/search`);\n    u.searchParams.set(\"q\", q);\n    u.searchParams.set(\"hl\", hl);\n    if (mode !== \"all\") u.searchParams.set(\"tbm\", mode);\n    if (pageIdx > 0) u.searchParams.set(\"start\", String(pageIdx * 10));\n    return u.toString();\n  };\n\n  const currentPage = Math.floor(start / 10);\n\n  const webResultsHtml = webResults.length\n    ? webResults\n        .map(\n          (r) => `\n      <article class=\"g-result\">\n        <div class=\"g-cite-row\">\n          <span class=\"g-fav-wrap\">\n            <img src=\"${escapeHtml(r.favicon)}\" alt=\"\" class=\"g-fav\" onerror=\"this.style.display='none'\" />\n          </span>\n          <div class=\"g-cite-text\">\n            <div class=\"g-site-name\">${escapeHtml(r.siteName)}</div>\n            <div class=\"g-url-line\">${escapeHtml(r.displayUrl)}</div>\n          </div>\n        </div>\n        <h3 class=\"g-title-h3\">\n          <a href=\"${escapeHtml(r.url)}\" class=\"g-title-link\">${r.titleHtml}</a>\n        </h3>\n        <div class=\"g-snippet\">${r.snippetHtml}</div>\n        ${\n          r.sitelinks && r.sitelinks.length > 0\n            ? `<div class=\"g-sitelinks\">${r.sitelinks\n                .map((s) => `<a href=\"${escapeHtml(s.url)}\" class=\"g-sitelink\">${escapeHtml(s.title)}</a>`)\n                .join(\"\")}</div>`\n            : \"\"\n        }\n      </article>`\n        )\n        .join(\"\")\n    : `<div class=\"g-empty\">「<b>${escapeHtml(q)}</b>」に一致する検索結果が見つかりませんでした。別のキーワードをお試しください。</div>`;\n\n  const imagesHtml = imageResults.length\n    ? `<div class=\"g-img-layout\" id=\"g-img-layout\">\n        <div class=\"g-img-col\">\n          <div class=\"g-img-grid\" id=\"g-img-grid\">${imageResults\n            .map(\n              (img) => `\n            <button type=\"button\" class=\"g-img-card\" title=\"${escapeHtml(img.title)}\" data-purl=\"${escapeHtml(img.purl)}\" data-murl=\"${escapeHtml(img.murl)}\" data-turl=\"${escapeHtml(img.turl)}\" data-title=\"${escapeHtml(img.title)}\" data-domain=\"${escapeHtml(img.domain)}\">\n              <div class=\"g-img-thumb-box\">\n                <img src=\"${escapeHtml(img.turl)}\" alt=\"${escapeHtml(img.title)}\" loading=\"lazy\" onerror=\"this.onerror=null;this.src='${escapeHtml(img.murl)}'\" />\n              </div>\n              <div class=\"g-img-meta\">\n                <div class=\"g-img-domain\">${escapeHtml(img.domain)}</div>\n                <div class=\"g-img-title\">${escapeHtml(img.title)}</div>\n              </div>\n            </button>`\n            )\n            .join(\"\")}</div>\n          <div class=\"g-load-more-wrap\">\n            <button type=\"button\" id=\"g-load-more-btn\" class=\"g-load-more-btn\">もっと表示</button>\n          </div>\n        </div>\n        <aside class=\"g-img-preview\" id=\"g-img-preview\" aria-hidden=\"true\">\n          <div class=\"g-prev-header\">\n            <a href=\"#\" id=\"g-prev-site-link\" class=\"g-prev-site\">\n              <img id=\"g-prev-fav\" src=\"\" alt=\"\" class=\"g-prev-fav\" onerror=\"this.style.display='none'\" />\n              <span id=\"g-prev-domain\" class=\"g-prev-domain\"></span>\n            </a>\n            <div class=\"g-prev-controls\">\n              <button type=\"button\" id=\"g-prev-prev\" class=\"g-prev-icon-btn\" title=\"前の画像\">&#8249;</button>\n              <button type=\"button\" id=\"g-prev-next\" class=\"g-prev-icon-btn\" title=\"次の画像\">&#8250;</button>\n              <button type=\"button\" id=\"g-prev-close\" class=\"g-prev-icon-btn\" title=\"閉じる\">&times;</button>\n            </div>\n          </div>\n          <a href=\"#\" id=\"g-prev-img-link\" class=\"g-prev-stage\" title=\"押すとこのページを開きます\">\n            <img id=\"g-prev-img\" src=\"\" alt=\"\" />\n          </a>\n          <div class=\"g-prev-footer\">\n            <div class=\"g-prev-title-row\">\n              <a href=\"#\" id=\"g-prev-title\" class=\"g-prev-title\"></a>\n              <a href=\"#\" id=\"g-prev-visit\" class=\"g-prev-visit-btn\">移動 &rsaquo;</a>\n            </div>\n            <div class=\"g-prev-hint\">画像または「移動」を押すとページを開きます</div>\n          </div>\n        </aside>\n      </div>`\n    : `<div class=\"g-empty\">画像が見つかりませんでした。</div>`;\n\n  const videosHtml = videoResults.length\n    ? `<div class=\"g-vid-list\" id=\"g-vid-list\">${videoResults\n        .map((v) => {\n          const isShort = Boolean(v.isShort || v.duration === \"Shorts\");\n          const targetUrl = isShort\n            ? `https://www.youtube.com/shorts/${escapeHtml(v.id)}`\n            : `https://www.youtube.com/watch?v=${escapeHtml(v.id)}`;\n          return `\n        <a href=\"${targetUrl}\" class=\"g-vid-card${isShort ? \" is-short\" : \"\"}\" data-vid=\"${escapeHtml(v.id)}\">\n          <div class=\"g-vid-thumb\">\n            <img src=\"${escapeHtml(v.thumbnail)}\" alt=\"${escapeHtml(v.title)}\" loading=\"lazy\"${\n              isShort\n                ? ` onerror=\"this.onerror=null;this.src='https://i.ytimg.com/vi/${escapeHtml(v.id)}/mqdefault.jpg'\"`\n                : \"\"\n            } />\n            <span class=\"g-vid-dur${isShort ? \" is-short\" : \"\"}\">${escapeHtml(isShort ? \"Shorts\" : v.duration)}</span>\n          </div>\n          <div class=\"g-vid-body\">\n            <div class=\"g-vid-title\">${escapeHtml(v.title)}</div>\n            <div class=\"g-vid-meta\">YouTube${isShort ? \" Shorts\" : \"\"} · ${escapeHtml(v.author)}${v.views ? ` · ${escapeHtml(v.views)}` : \"\"}${v.published ? ` · ${escapeHtml(v.published)}` : \"\"}</div>\n          </div>\n        </a>`;\n        })\n        .join(\"\")}</div>\n        ${\n          videoContinuation\n            ? `<div class=\"g-load-more-wrap g-vid-more\">\n                <button type=\"button\" id=\"g-load-more-btn\" class=\"g-load-more-btn\">もっと表示</button>\n              </div>`\n            : \"\"\n        }`\n    : `<div class=\"g-empty\">動画が見つかりませんでした。</div>`;\n\n  const newsHtml = newsResults.length\n    ? `<div class=\"g-news-list\">${newsResults\n        .map(\n          (n) => `\n        <a href=\"${escapeHtml(n.url)}\" class=\"g-news-card\">\n          <div class=\"g-news-source\">${escapeHtml(n.source)}</div>\n          <div class=\"g-news-title\">${escapeHtml(n.title)}</div>\n          <div class=\"g-news-date\">${escapeHtml(n.pubDate)}</div>\n        </a>`\n        )\n        .join(\"\")}</div>`\n    : `<div class=\"g-empty\">ニュースが見つかりませんでした。</div>`;\n\n  const relatedHtml =\n    mode === \"all\" && related.length > 0\n      ? `<section class=\"g-related\">\n          <h2 class=\"g-related-heading\">関連性の高い検索</h2>\n          <div class=\"g-related-grid\">\n            ${related\n              .map(\n                (term) => `\n              <a href=\"${escapeHtml(`${origin}/search?q=${encodeURIComponent(term)}&hl=${encodeURIComponent(hl)}`)}\" class=\"g-related-chip\">\n                <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#5f6368\" stroke-width=\"2\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg>\n                <span>${escapeHtml(term)}</span>\n              </a>`\n              )\n              .join(\"\")}\n          </div>\n        </section>`\n      : \"\";\n\n  const knowledgePanelHtml =\n    mode === \"all\" && wiki\n      ? `<aside class=\"g-kp\">\n          ${wiki.thumbnail ? `<img src=\"${escapeHtml(wiki.thumbnail)}\" alt=\"${escapeHtml(wiki.title)}\" class=\"g-kp-img\" />` : \"\"}\n          <div class=\"g-kp-body\">\n            <h2 class=\"g-kp-title\">${escapeHtml(wiki.title)}</h2>\n            ${wiki.description ? `<div class=\"g-kp-sub\">${escapeHtml(wiki.description)}</div>` : \"\"}\n            <p class=\"g-kp-extract\">${escapeHtml(wiki.extract)}</p>\n            <a href=\"${escapeHtml(wiki.url)}\" class=\"g-kp-link\">Wikipedia で詳細を見る →</a>\n          </div>\n        </aside>`\n      : \"\";\n\n  const paginationHtml =\n    mode === \"all\" && webResults.length > 0\n      ? `<nav class=\"g-pager\" aria-label=\"ページ送り\">\n          ${currentPage > 0 ? `<a href=\"${escapeHtml(makePageUrl(currentPage - 1))}\" class=\"g-page-nav\">‹ 前へ</a>` : \"\"}\n          <div class=\"g-pager-brand\">\n            <span class=\"gb-blue\">G</span>\n            ${Array.from({ length: 8 })\n              .map((_, i) => {\n                const active = i === currentPage;\n                return `<a href=\"${escapeHtml(makePageUrl(i))}\" class=\"g-page-num ${active ? \"active\" : \"\"}\">\n                  <span class=\"${active ? \"gb-red\" : \"gb-yellow\"}\">o</span>\n                  <span class=\"g-page-digit\">${i + 1}</span>\n                </a>`;\n              })\n              .join(\"\")}\n            <span class=\"gb-blue\">g</span><span class=\"gb-green\">l</span><span class=\"gb-red\">e</span>\n          </div>\n          <a href=\"${escapeHtml(makePageUrl(currentPage + 1))}\" class=\"g-page-nav\">次へ ›</a>\n        </nav>`\n      : \"\";\n\n  return `<!DOCTYPE html>\n<html lang=\"${escapeHtml(hl)}\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n  <title>${escapeHtml(q)} - Google 検索</title>\n  <style>\n    * { box-sizing: border-box; }\n    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Hiragino Sans\", \"Noto Sans JP\", Arial, sans-serif; background: #ffffff; color: #202124; -webkit-font-smoothing: antialiased; }\n    a { text-decoration: none; color: inherit; }\n    .g-header { position: sticky; top: 0; z-index: 40; background: #ffffff; border-bottom: 1px solid #ebebeb; }\n    .g-header-top { max-width: 1220px; margin: 0 auto; padding: 20px 24px 12px; display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }\n    .g-logo-link { display: flex; align-items: center; flex-shrink: 0; }\n    .g-search-wrap { position: relative; flex: 1; max-width: 690px; min-width: 240px; }\n    .g-search-form { display: flex; align-items: center; height: 46px; background: #ffffff; border: 1px solid #dfe1e5; border-radius: 24px; padding: 0 14px 0 20px; box-shadow: 0 1px 6px rgba(32, 33, 36, 0.08); transition: box-shadow 0.15s, border-color 0.15s; }\n    .g-search-form:hover, .g-search-form:focus-within { box-shadow: 0 2px 8px rgba(32, 33, 36, 0.16); border-color: rgba(223, 225, 229, 0); }\n    .g-search-input { flex: 1; border: none; outline: none; font-size: 16px; color: #202124; background: transparent; min-width: 0; }\n    .g-clear-btn { background: none; border: none; color: #70757a; font-size: 20px; cursor: pointer; padding: 4px 10px; line-height: 1; }\n    .g-divider { width: 1px; height: 24px; background: #dadce0; margin: 0 4px; }\n    .g-submit-btn { background: none; border: none; cursor: pointer; padding: 6px 8px; display: flex; align-items: center; justify-content: center; }\n    .g-suggest-box { display: none; position: absolute; top: 50px; left: 0; right: 0; background: #ffffff; border: 1px solid #dfe1e5; border-radius: 18px; box-shadow: 0 6px 18px rgba(32, 33, 36, 0.18); padding: 8px 0; z-index: 60; }\n    .g-suggest-item { display: flex; align-items: center; gap: 12px; padding: 9px 18px; font-size: 14px; color: #202124; cursor: pointer; }\n    .g-suggest-item:hover { background: #f1f3f4; }\n    .g-tabs { max-width: 1220px; margin: 0 auto; padding: 0 24px 0 144px; display: flex; gap: 22px; overflow-x: auto; }\n    .g-tab { display: inline-flex; align-items: center; gap: 6px; padding: 10px 4px 11px; font-size: 14px; color: #5f6368; border-bottom: 3px solid transparent; white-space: nowrap; font-weight: 500; }\n    .g-tab:hover { color: #202124; }\n    .g-tab.active { color: #1a73e8; border-bottom-color: #1a73e8; }\n    .g-main { max-width: 1220px; margin: 0 auto; padding: 14px 24px 48px 144px; }\n    .g-stats { font-size: 13px; color: #70757a; margin-bottom: 18px; }\n    .g-columns { display: flex; gap: 44px; align-items: flex-start; }\n    .g-results-col { flex: 1; max-width: 652px; min-width: 0; }\n    .g-result { margin-bottom: 28px; }\n    .g-cite-row { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; }\n    .g-fav-wrap { width: 28px; height: 28px; border-radius: 50%; background: #f1f3f4; border: 1px solid #dadce0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }\n    .g-fav { width: 16px; height: 16px; object-fit: contain; }\n    .g-cite-text { min-width: 0; }\n    .g-site-name { font-size: 14px; color: #202124; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .g-url-line { font-size: 12px; color: #4d5156; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .g-title-h3 { margin: 2px 0 4px; font-weight: 400; font-size: 20px; line-height: 1.35; }\n    .g-title-link { color: #1a0dab; }\n    .g-title-link:hover { text-decoration: underline; }\n    .g-title-link:visited { color: #681da8; }\n    .g-snippet { font-size: 14px; line-height: 1.58; color: #4d5156; word-break: break-word; }\n    .g-snippet b, .g-snippet strong { font-weight: 600; color: #202124; }\n    .g-sitelinks { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px 18px; }\n    .g-sitelink { font-size: 13px; color: #1a0dab; }\n    .g-sitelink:hover { text-decoration: underline; }\n    .g-kp { width: 340px; flex-shrink: 0; border: 1px solid #dadce0; border-radius: 16px; overflow: hidden; background: #ffffff; }\n    .g-kp-img { width: 100%; max-height: 200px; object-fit: cover; display: block; background: #f8f9fa; }\n    .g-kp-body { padding: 16px 18px; }\n    .g-kp-title { margin: 0 0 4px; font-size: 22px; font-weight: 500; color: #202124; }\n    .g-kp-sub { font-size: 13px; color: #5f6368; margin-bottom: 10px; }\n    .g-kp-extract { font-size: 13.5px; line-height: 1.58; color: #4d5156; margin: 0 0 12px; }\n    .g-kp-link { font-size: 13px; color: #1a73e8; font-weight: 500; }\n    .g-kp-link:hover { text-decoration: underline; }\n    .g-related { margin-top: 32px; padding-top: 20px; border-top: 1px solid #ebebeb; }\n    .g-related-heading { font-size: 18px; font-weight: 400; margin: 0 0 14px; color: #202124; }\n    .g-related-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; }\n    .g-related-chip { display: flex; align-items: center; gap: 12px; background: #f1f3f4; border-radius: 24px; padding: 11px 16px; font-size: 14px; color: #202124; transition: background 0.15s; }\n    .g-related-chip:hover { background: #e8eaed; }\n    .g-pager { margin-top: 36px; display: flex; align-items: center; justify-content: center; gap: 18px; }\n    .g-pager-brand { display: flex; align-items: flex-start; font-size: 28px; font-weight: 500; letter-spacing: 1px; }\n    .gb-blue { color: #4285F4; } .gb-red { color: #EA4335; } .gb-yellow { color: #FBBC05; } .gb-green { color: #34A853; }\n    .g-page-num { display: flex; flex-direction: column; align-items: center; margin: 0 2px; }\n    .g-page-digit { font-size: 13px; color: #4285F4; margin-top: 2px; }\n    .g-page-num.active .g-page-digit { color: #202124; font-weight: 700; }\n    .g-page-nav { font-size: 14px; color: #1a73e8; padding: 6px 10px; border-radius: 6px; }\n    .g-page-nav:hover { background: #e8f0fe; }\n    .g-img-layout { display: flex; gap: 24px; align-items: flex-start; }\n    .g-img-col { flex: 1; min-width: 0; }\n    .g-img-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 14px; }\n    .g-img-card { display: flex; flex-direction: column; width: 100%; padding: 0; text-align: left; font-family: inherit; cursor: pointer; border-radius: 12px; overflow: hidden; border: 1px solid #ebebeb; background: #fff; transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s; }\n    .g-img-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }\n    .g-img-card.selected { border-color: #1a73e8; box-shadow: 0 0 0 2px #1a73e8; }\n    .g-img-thumb-box { width: 100%; height: 155px; background: #f1f3f4; overflow: hidden; }\n    .g-img-thumb-box img { width: 100%; height: 100%; object-fit: cover; display: block; }\n    .g-img-meta { width: 100%; padding: 8px 10px; }\n    .g-img-domain { font-size: 11px; color: #5f6368; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .g-img-title { font-size: 12.5px; color: #202124; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .g-img-preview { display: none; width: 400px; flex-shrink: 0; position: sticky; top: 120px; max-height: calc(100vh - 136px); background: #202124; color: #e8eaed; border-radius: 18px; border: 1px solid #3c4043; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.24); overflow: hidden; flex-direction: column; }\n    .g-img-layout.has-preview .g-img-preview { display: flex; }\n    .g-prev-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-bottom: 1px solid #303134; }\n    .g-prev-site { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13.5px; font-weight: 500; color: #e8eaed; }\n    .g-prev-site:hover .g-prev-domain { text-decoration: underline; }\n    .g-prev-fav { width: 18px; height: 18px; border-radius: 50%; background: #fff; flex-shrink: 0; }\n    .g-prev-domain { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n    .g-prev-controls { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }\n    .g-prev-icon-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background: transparent; color: #bdc1c6; font-size: 20px; line-height: 1; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s, color 0.15s; }\n    .g-prev-icon-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.12); color: #ffffff; }\n    .g-prev-icon-btn:disabled { opacity: 0.35; cursor: default; }\n    .g-prev-stage { display: flex; align-items: center; justify-content: center; background: #171717; padding: 12px; min-height: 220px; max-height: 360px; overflow: hidden; cursor: pointer; }\n    .g-prev-stage img { max-width: 100%; max-height: 336px; object-fit: contain; border-radius: 8px; display: block; }\n    .g-prev-footer { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; }\n    .g-prev-title-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\n    .g-prev-title { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 500; line-height: 1.4; color: #e8eaed; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n    .g-prev-title:hover { text-decoration: underline; }\n    .g-prev-visit-btn { flex-shrink: 0; display: inline-flex; align-items: center; gap: 4px; padding: 8px 16px; border-radius: 20px; background: #a8c7fa; color: #062e6f; font-size: 13px; font-weight: 600; white-space: nowrap; transition: background 0.15s; }\n    .g-prev-visit-btn:hover { background: #d3e3fd; }\n    .g-prev-hint { font-size: 11.5px; color: #9aa0a6; }\n    .g-vid-list { display: flex; flex-direction: column; gap: 18px; max-width: 720px; }\n    .g-vid-card { display: flex; gap: 16px; padding: 10px; border-radius: 12px; border: 1px solid #ebebeb; transition: background 0.15s; }\n    .g-vid-card:hover { background: #f8f9fa; }\n    .g-vid-thumb { position: relative; width: 192px; height: 108px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: #000; }\n    .g-vid-card.is-short .g-vid-thumb { width: 192px; height: 152px; display: flex; align-items: center; justify-content: center; background: #121212; }\n    .g-vid-thumb img { width: 100%; height: 100%; object-fit: cover; }\n    .g-vid-card.is-short .g-vid-thumb img { width: 86px; height: 152px; object-fit: cover; border-radius: 6px; }\n    .g-vid-dur { position: absolute; bottom: 6px; right: 6px; background: rgba(0, 0, 0, 0.8); color: #fff; font-size: 11px; padding: 2px 6px; border-radius: 4px; }\n    .g-vid-dur.is-short { background: #ff0000; font-weight: 700; }\n    .g-vid-body { min-width: 0; display: flex; flex-direction: column; justify-content: center; }\n    .g-vid-title { font-size: 17px; color: #1a0dab; line-height: 1.35; margin-bottom: 6px; }\n    .g-vid-card:hover .g-vid-title { text-decoration: underline; }\n    .g-vid-meta { font-size: 13px; color: #4d5156; }\n    .g-news-list { display: flex; flex-direction: column; gap: 14px; max-width: 720px; }\n    .g-news-card { display: block; padding: 14px 16px; border: 1px solid #dadce0; border-radius: 12px; transition: background 0.15s; }\n    .g-news-card:hover { background: #f8f9fa; }\n    .g-news-source { font-size: 12px; font-weight: 600; color: #1a73e8; margin-bottom: 4px; }\n    .g-news-title { font-size: 16px; color: #1a0dab; line-height: 1.4; margin-bottom: 6px; }\n    .g-news-date { font-size: 12px; color: #5f6368; }\n    .g-empty { padding: 32px 0; color: #4d5156; font-size: 15px; }\n    .g-load-more-wrap { margin-top: 24px; display: flex; justify-content: center; }\n    .g-load-more-wrap.g-vid-more { max-width: 720px; }\n    .g-load-more-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 240px; padding: 11px 28px; border-radius: 24px; background: #f1f3f4; border: 1px solid #dadce0; color: #202124; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.15s, border-color 0.15s; }\n    .g-load-more-btn:hover:not(:disabled) { background: #e8eaed; border-color: #c6c9ce; }\n    .g-load-more-btn:disabled { opacity: 0.65; cursor: default; }\n    .g-tab-ai { gap: 6px; }\n    .g-tab-ai.active { color: #1967d2; border-bottom-color: #6b4fbb; }\n    .g-aim-layout { display: flex; gap: 32px; align-items: flex-start; }\n    .g-aim-main { flex: 1; max-width: 740px; min-width: 0; }\n    .g-aim-thread { display: flex; flex-direction: column; gap: 20px; }\n    .g-aim-user-msg { align-self: flex-end; background: #e8f0fe; color: #174ea6; padding: 10px 16px; border-radius: 18px 18px 4px 18px; font-size: 15px; font-weight: 500; max-width: 85%; }\n    .g-aim-card { background: linear-gradient(180deg, #f8faff 0%, #ffffff 100%); border: 1px solid #d2e3fc; border-radius: 16px; padding: 20px 22px; box-shadow: 0 2px 10px rgba(26, 115, 232, 0.06); }\n    .g-aim-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #1a73e8; margin-bottom: 12px; }\n    .g-aim-body { font-size: 15px; line-height: 1.72; color: #202124; word-break: break-word; }\n    .g-aim-body h1, .g-aim-body h2, .g-aim-body h3 { margin: 14px 0 8px; font-size: 17px; font-weight: 600; color: #1a1b1e; }\n    .g-aim-body p { margin: 0 0 10px; }\n    .g-aim-body ul, .g-aim-body ol { margin: 6px 0 12px; padding-left: 22px; }\n    .g-aim-body li { margin-bottom: 5px; }\n    .g-aim-body code { background: #f1f3f4; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 13px; }\n    .g-aim-body pre { background: #202124; color: #f8f9fa; padding: 12px 14px; border-radius: 10px; overflow-x: auto; font-size: 13px; }\n    .g-aim-body pre code { background: transparent; padding: 0; color: inherit; }\n    .g-aim-body a { color: #1a73e8; text-decoration: underline; }\n    .g-aim-skeleton { display: flex; flex-direction: column; gap: 10px; }\n    .g-aim-shimmer { height: 14px; border-radius: 7px; background: linear-gradient(90deg, #e8f0fe 25%, #f1f3f4 50%, #e8f0fe 75%); background-size: 200% 100%; animation: g-shimmer 1.4s infinite; }\n    @keyframes g-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }\n    .g-aim-followup { margin-top: 20px; display: flex; align-items: center; gap: 10px; background: #ffffff; border: 1px solid #dadce0; border-radius: 26px; padding: 6px 8px 6px 18px; box-shadow: 0 2px 8px rgba(32, 33, 36, 0.08); }\n    .g-aim-followup input { flex: 1; border: none; outline: none; font-size: 15px; color: #202124; min-width: 0; }\n    .g-aim-followup button { background: #1a73e8; color: #fff; border: none; border-radius: 20px; padding: 8px 18px; font-size: 13.5px; font-weight: 600; cursor: pointer; }\n    .g-aim-followup button:disabled { opacity: 0.55; cursor: default; }\n    .g-aim-sources { width: 320px; flex-shrink: 0; border: 1px solid #dadce0; border-radius: 16px; padding: 16px; background: #ffffff; }\n    .g-aim-sources-title { font-size: 14px; font-weight: 600; color: #202124; margin: 0 0 12px; }\n    .g-aim-source-list { display: flex; flex-direction: column; gap: 10px; }\n    .g-aim-source-card { display: flex; align-items: flex-start; gap: 10px; padding: 10px; border-radius: 10px; background: #f8f9fa; border: 1px solid #ebebeb; transition: background 0.15s; }\n    .g-aim-source-card:hover { background: #e8f0fe; }\n    .g-aim-source-fav { width: 16px; height: 16px; border-radius: 4px; margin-top: 2px; flex-shrink: 0; }\n    .g-aim-source-name { font-size: 13px; font-weight: 500; color: #1a0dab; line-height: 1.35; }\n    .g-aim-source-domain { font-size: 11px; color: #5f6368; margin-top: 2px; word-break: break-all; }\n    .g-aim-error { color: #c5221f; background: #fce8e6; border: 1px solid #f6aea9; padding: 12px 14px; border-radius: 10px; font-size: 13.5px; line-height: 1.5; }\n    @media (max-width: 960px) {\n      .g-tabs, .g-main { padding-left: 20px; padding-right: 20px; }\n      .g-columns, .g-aim-layout { flex-direction: column; }\n      .g-kp, .g-aim-sources { width: 100%; }\n      .g-related-grid { grid-template-columns: 1fr; }\n      .g-img-preview { position: fixed; left: 12px; right: 12px; bottom: 12px; top: auto; width: auto; max-height: 76vh; z-index: 80; }\n      .g-prev-stage { min-height: 170px; max-height: 240px; }\n      .g-prev-stage img { max-height: 220px; }\n    }\n  </style>\n</head>\n<body>\n  <header class=\"g-header\">\n    <div class=\"g-header-top\">\n      <a href=\"${escapeHtml(`${origin}/?hl=${encodeURIComponent(hl)}`)}\" class=\"g-logo-link\" title=\"Google ホーム\">\n        ${GOOGLE_WORDMARK_SVG}\n      </a>\n      <div class=\"g-search-wrap\">\n        <form action=\"${escapeHtml(`${origin}/search`)}\" method=\"GET\" class=\"g-search-form\" id=\"g-search-form\">\n          <input type=\"hidden\" name=\"hl\" value=\"${escapeHtml(hl)}\" />\n          ${mode === \"aim\" ? `<input type=\"hidden\" name=\"udm\" value=\"50\" />` : mode !== \"all\" ? `<input type=\"hidden\" name=\"tbm\" value=\"${escapeHtml(mode)}\" />` : \"\"}\n          <input type=\"text\" name=\"q\" id=\"g-search-input\" class=\"g-search-input\" value=\"${escapeHtml(q)}\" autocomplete=\"off\" placeholder=\"${mode === \"aim\" ? \"AI モードで質問・検索...\" : \"Google で検索...\"}\" />\n          <button type=\"button\" class=\"g-clear-btn\" id=\"g-clear-btn\" title=\"クリア\">&times;</button>\n          <span class=\"g-divider\"></span>\n          <button type=\"submit\" class=\"g-submit-btn\" title=\"検索\">\n            <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#4285F4\" stroke-width=\"2.2\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n          </button>\n        </form>\n        <div class=\"g-suggest-box\" id=\"g-suggest-box\"></div>\n      </div>\n    </div>\n    <nav class=\"g-tabs\">\n      <a href=\"${escapeHtml(makeTabUrl(\"aim\"))}\" class=\"g-tab g-tab-ai ${mode === \"aim\" ? \"active\" : \"\"}\">✨ AI モード</a>\n      <a href=\"${escapeHtml(makeTabUrl(\"all\"))}\" class=\"g-tab ${mode === \"all\" ? \"active\" : \"\"}\">すべて</a>\n      <a href=\"${escapeHtml(makeTabUrl(\"isch\"))}\" class=\"g-tab ${mode === \"isch\" ? \"active\" : \"\"}\">画像</a>\n      <a href=\"${escapeHtml(makeTabUrl(\"vid\"))}\" class=\"g-tab ${mode === \"vid\" ? \"active\" : \"\"}\">動画</a>\n      <a href=\"${escapeHtml(makeTabUrl(\"nws\"))}\" class=\"g-tab ${mode === \"nws\" ? \"active\" : \"\"}\">ニュース</a>\n    </nav>\n  </header>\n\n  <main class=\"g-main\">\n    <div class=\"g-stats\">${mode === \"aim\" ? \"Google AI モード (Gemini + Web 検索グラウンディング)\" : `検索時間: ${escapeHtml(elapsed)} 秒`}</div>\n    ${\n      mode === \"aim\"\n        ? `<div class=\"g-aim-layout\">\n            <div class=\"g-aim-main\">\n              <div class=\"g-aim-thread\" id=\"g-aim-thread\"></div>\n              <form class=\"g-aim-followup\" id=\"g-aim-followup-form\" data-no-intercept=\"true\">\n                <input type=\"text\" id=\"g-aim-followup-input\" placeholder=\"続けて質問する...\" autocomplete=\"off\" />\n                <button type=\"submit\" id=\"g-aim-followup-btn\">送信</button>\n              </form>\n            </div>\n            <aside class=\"g-aim-sources\" id=\"g-aim-sources\">\n              <h3 class=\"g-aim-sources-title\">参照元サイト</h3>\n              <div class=\"g-aim-source-list\" id=\"g-aim-source-list\">\n                <div style=\"font-size:12.5px;color:#70757a;\">関連ソースを読み込んでいます...</div>\n              </div>\n            </aside>\n          </div>`\n        : mode === \"isch\"\n        ? imagesHtml\n        : mode === \"vid\"\n        ? videosHtml\n        : mode === \"nws\"\n        ? newsHtml\n        : `<div class=\"g-columns\">\n            <div class=\"g-results-col\">\n              ${webResultsHtml}\n              ${relatedHtml}\n              ${paginationHtml}\n            </div>\n            ${knowledgePanelHtml}\n          </div>`\n    }\n  </main>\n\n  <script>\n    (function() {\n      var realParentRef = window.parent;\n      var input = document.getElementById(\"g-search-input\");\n      var clearBtn = document.getElementById(\"g-clear-btn\");\n      var suggestBox = document.getElementById(\"g-suggest-box\");\n      var origin = ${JSON.stringify(origin)};\n      var hl = ${JSON.stringify(hl)};\n      var mode = ${JSON.stringify(mode)};\n      var initialQuery = ${JSON.stringify(q)};\n      var suggestEndpoint = ${JSON.stringify(suggestEndpoint)};\n      var aiEndpoint = ${JSON.stringify(aiEndpoint)};\n      var moreEndpoint = ${JSON.stringify(moreEndpoint)};\n      var imgOffset = ${start + 40};\n      var vidContinuation = ${JSON.stringify(videoContinuation)};\n\n      function escapeHtmlClient(s) {\n        return String(s || \"\")\n          .replace(/&/g, \"&amp;\")\n          .replace(/</g, \"&lt;\")\n          .replace(/>/g, \"&gt;\")\n          .replace(/\"/g, \"&quot;\")\n          .replace(/'/g, \"&#39;\");\n      }\n\n      if (clearBtn && input) {\n        clearBtn.addEventListener(\"click\", function() {\n          input.value = \"\";\n          input.focus();\n          if (suggestBox) suggestBox.style.display = \"none\";\n        });\n      }\n\n      var debounceTimer = null;\n      if (input && suggestBox) {\n        input.addEventListener(\"input\", function() {\n          var val = input.value.trim();\n          if (debounceTimer) clearTimeout(debounceTimer);\n          if (!val) {\n            suggestBox.style.display = \"none\";\n            return;\n          }\n          debounceTimer = setTimeout(function() {\n            fetch(suggestEndpoint + \"?q=\" + encodeURIComponent(val) + \"&hl=\" + encodeURIComponent(hl))\n              .then(function(r) { return r.json(); })\n              .then(function(list) {\n                if (!Array.isArray(list) || list.length === 0) {\n                  suggestBox.style.display = \"none\";\n                  return;\n                }\n                suggestBox.innerHTML = \"\";\n                list.forEach(function(item) {\n                  var div = document.createElement(\"div\");\n                  div.className = \"g-suggest-item\";\n                  div.textContent = item;\n                  div.addEventListener(\"mousedown\", function(ev) {\n                    ev.preventDefault();\n                    var suffix = mode === \"aim\" ? \"&udm=50\" : (mode !== \"all\" ? \"&tbm=\" + encodeURIComponent(mode) : \"\");\n                    var url = origin + \"/search?q=\" + encodeURIComponent(item) + \"&hl=\" + encodeURIComponent(hl) + suffix;\n                    realParentRef.postMessage({ type: \"IFRAME_NAVIGATE\", url: url }, \"*\");\n                  });\n                  suggestBox.appendChild(div);\n                });\n                suggestBox.style.display = \"block\";\n              })\n              .catch(function() {});\n          }, 180);\n        });\n        input.addEventListener(\"blur\", function() {\n          setTimeout(function() { suggestBox.style.display = \"none\"; }, 150);\n        });\n      }\n\n      if (mode === \"isch\") {\n        var imgLayout = document.getElementById(\"g-img-layout\");\n        var imgGridEl = document.getElementById(\"g-img-grid\");\n        var prevBox = document.getElementById(\"g-img-preview\");\n        var prevSiteLink = document.getElementById(\"g-prev-site-link\");\n        var prevFav = document.getElementById(\"g-prev-fav\");\n        var prevDomain = document.getElementById(\"g-prev-domain\");\n        var prevImgLink = document.getElementById(\"g-prev-img-link\");\n        var prevImg = document.getElementById(\"g-prev-img\");\n        var prevTitle = document.getElementById(\"g-prev-title\");\n        var prevVisit = document.getElementById(\"g-prev-visit\");\n        var prevBtnPrev = document.getElementById(\"g-prev-prev\");\n        var prevBtnNext = document.getElementById(\"g-prev-next\");\n        var prevBtnClose = document.getElementById(\"g-prev-close\");\n        var selectedCardEl = null;\n\n        function getImgCards() {\n          return imgGridEl ? Array.prototype.slice.call(imgGridEl.querySelectorAll(\".g-img-card\")) : [];\n        }\n\n        function openImagePreview(card) {\n          if (!card || !imgLayout || !prevBox) return;\n          var cards = getImgCards();\n          var idx = cards.indexOf(card);\n          if (selectedCardEl && selectedCardEl !== card) {\n            selectedCardEl.classList.remove(\"selected\");\n          }\n          selectedCardEl = card;\n          card.classList.add(\"selected\");\n\n          var purl = card.getAttribute(\"data-purl\") || \"#\";\n          var murl = card.getAttribute(\"data-murl\") || \"\";\n          var turl = card.getAttribute(\"data-turl\") || \"\";\n          var title = card.getAttribute(\"data-title\") || \"\";\n          var domain = card.getAttribute(\"data-domain\") || \"\";\n\n          if (prevSiteLink) prevSiteLink.href = purl;\n          if (prevImgLink) prevImgLink.href = purl;\n          if (prevTitle) {\n            prevTitle.href = purl;\n            prevTitle.textContent = title || domain;\n          }\n          if (prevVisit) prevVisit.href = purl;\n          if (prevDomain) prevDomain.textContent = domain;\n          if (prevFav) {\n            if (domain) {\n              prevFav.style.display = \"block\";\n              prevFav.src = \"https://www.google.com/s2/favicons?sz=32&domain=\" + encodeURIComponent(domain);\n            } else {\n              prevFav.style.display = \"none\";\n            }\n          }\n          if (prevImg) {\n            prevImg.alt = title;\n            prevImg.onerror = function() {\n              if (turl && prevImg.src !== turl) {\n                prevImg.onerror = null;\n                prevImg.src = turl;\n              }\n            };\n            prevImg.src = murl || turl;\n          }\n          if (prevBtnPrev) prevBtnPrev.disabled = idx <= 0;\n          if (prevBtnNext) prevBtnNext.disabled = idx < 0 || idx >= cards.length - 1;\n\n          imgLayout.classList.add(\"has-preview\");\n          prevBox.setAttribute(\"aria-hidden\", \"false\");\n        }\n\n        function closeImagePreview() {\n          if (!imgLayout || !prevBox) return;\n          imgLayout.classList.remove(\"has-preview\");\n          prevBox.setAttribute(\"aria-hidden\", \"true\");\n          if (selectedCardEl) {\n            selectedCardEl.classList.remove(\"selected\");\n            selectedCardEl = null;\n          }\n        }\n\n        if (imgGridEl) {\n          imgGridEl.addEventListener(\"click\", function(ev) {\n            var target = ev.target;\n            while (target && target !== imgGridEl) {\n              if (target.classList && target.classList.contains(\"g-img-card\")) {\n                ev.preventDefault();\n                openImagePreview(target);\n                return;\n              }\n              target = target.parentElement;\n            }\n          });\n        }\n        if (prevBtnClose) {\n          prevBtnClose.addEventListener(\"click\", closeImagePreview);\n        }\n        if (prevBtnPrev) {\n          prevBtnPrev.addEventListener(\"click\", function() {\n            var cards = getImgCards();\n            var idx = selectedCardEl ? cards.indexOf(selectedCardEl) : -1;\n            if (idx > 0) {\n              openImagePreview(cards[idx - 1]);\n              cards[idx - 1].scrollIntoView({ block: \"nearest\", behavior: \"smooth\" });\n            }\n          });\n        }\n        if (prevBtnNext) {\n          prevBtnNext.addEventListener(\"click\", function() {\n            var cards = getImgCards();\n            var idx = selectedCardEl ? cards.indexOf(selectedCardEl) : -1;\n            if (idx >= 0 && idx < cards.length - 1) {\n              openImagePreview(cards[idx + 1]);\n              cards[idx + 1].scrollIntoView({ block: \"nearest\", behavior: \"smooth\" });\n            }\n          });\n        }\n        document.addEventListener(\"keydown\", function(ev) {\n          if (ev.key === \"Escape\" && imgLayout && imgLayout.classList.contains(\"has-preview\")) {\n            closeImagePreview();\n          }\n        });\n      }\n\n      var loadMoreBtn = document.getElementById(\"g-load-more-btn\");\n      if (loadMoreBtn && (mode === \"isch\" || mode === \"vid\")) {\n        var seenMoreKeys = {};\n        if (mode === \"isch\") {\n          var existingImgs = document.querySelectorAll(\"#g-img-grid img\");\n          for (var ei = 0; ei < existingImgs.length; ei++) {\n            var srcAttr = existingImgs[ei].getAttribute(\"src\");\n            if (srcAttr) seenMoreKeys[srcAttr] = true;\n          }\n        } else {\n          var existingVids = document.querySelectorAll(\"#g-vid-list a\");\n          for (var evi = 0; evi < existingVids.length; evi++) {\n            var vidAttr = existingVids[evi].getAttribute(\"data-vid\") || existingVids[evi].getAttribute(\"href\");\n            if (vidAttr) seenMoreKeys[vidAttr] = true;\n          }\n        }\n\n        loadMoreBtn.addEventListener(\"click\", function() {\n          if (loadMoreBtn.disabled) return;\n          loadMoreBtn.disabled = true;\n          loadMoreBtn.textContent = \"読み込み中...\";\n          var qs = \"q=\" + encodeURIComponent(initialQuery) + \"&mode=\" + encodeURIComponent(mode) + \"&hl=\" + encodeURIComponent(hl);\n          if (mode === \"isch\") {\n            qs += \"&offset=\" + encodeURIComponent(String(imgOffset));\n          } else {\n            qs += \"&continuation=\" + encodeURIComponent(vidContinuation || \"\");\n          }\n          fetch(moreEndpoint + \"?\" + qs)\n            .then(function(r) { return r.json(); })\n            .then(function(data) {\n              var items = Array.isArray(data && data.items) ? data.items : [];\n              var added = 0;\n              if (mode === \"isch\") {\n                var grid = document.getElementById(\"g-img-grid\");\n                if (grid) {\n                  items.forEach(function(img) {\n                    var key = img.turl || img.murl || \"\";\n                    if (!key || seenMoreKeys[key]) return;\n                    seenMoreKeys[key] = true;\n                    added++;\n                    var cardBtn = document.createElement(\"button\");\n                    cardBtn.type = \"button\";\n                    cardBtn.className = \"g-img-card\";\n                    cardBtn.title = img.title || \"\";\n                    cardBtn.setAttribute(\"data-purl\", img.purl || img.murl || key);\n                    cardBtn.setAttribute(\"data-murl\", img.murl || img.turl || key);\n                    cardBtn.setAttribute(\"data-turl\", img.turl || img.murl || key);\n                    cardBtn.setAttribute(\"data-title\", img.title || \"\");\n                    cardBtn.setAttribute(\"data-domain\", img.domain || \"\");\n                    cardBtn.innerHTML =\n                      '<div class=\"g-img-thumb-box\">' +\n                        '<img src=\"' + escapeHtmlClient(img.turl || img.murl) + '\" alt=\"' + escapeHtmlClient(img.title || \"\") + '\" loading=\"lazy\" onerror=\"this.onerror=null;this.src=\\\\'' + escapeHtmlClient(img.murl || img.turl) + '\\\\'\" />' +\n                      '</div>' +\n                      '<div class=\"g-img-meta\">' +\n                        '<div class=\"g-img-domain\">' + escapeHtmlClient(img.domain || \"\") + '</div>' +\n                        '<div class=\"g-img-title\">' + escapeHtmlClient(img.title || \"\") + '</div>' +\n                      '</div>';\n                    grid.appendChild(cardBtn);\n                  });\n                }\n                if (typeof data.nextOffset === \"number\") {\n                  imgOffset = data.nextOffset;\n                } else {\n                  imgOffset += 40;\n                }\n                if (added === 0 || !data.hasMore) {\n                  loadMoreBtn.textContent = \"これ以上の画像はありません\";\n                  loadMoreBtn.disabled = true;\n                } else {\n                  loadMoreBtn.textContent = \"もっと表示\";\n                  loadMoreBtn.disabled = false;\n                }\n              } else {\n                var list = document.getElementById(\"g-vid-list\");\n                if (list) {\n                  items.forEach(function(v) {\n                    var vidId = String(v.id || \"\");\n                    if (!vidId || seenMoreKeys[vidId]) return;\n                    seenMoreKeys[vidId] = true;\n                    added++;\n                    var isShort = Boolean(v.isShort || v.duration === \"Shorts\");\n                    var vUrl = isShort\n                      ? \"https://www.youtube.com/shorts/\" + vidId\n                      : \"https://www.youtube.com/watch?v=\" + vidId;\n                    var a = document.createElement(\"a\");\n                    a.className = isShort ? \"g-vid-card is-short\" : \"g-vid-card\";\n                    a.href = vUrl;\n                    a.setAttribute(\"data-vid\", vidId);\n                    var metaParts = [isShort ? \"YouTube Shorts\" : \"YouTube\", v.author || \"YouTube\"];\n                    if (v.views) metaParts.push(v.views);\n                    if (v.published) metaParts.push(v.published);\n                    var thumbSrc = v.thumbnail || (isShort\n                      ? \"https://i.ytimg.com/vi/\" + vidId + \"/oardefault.jpg\"\n                      : \"https://i.ytimg.com/vi/\" + vidId + \"/mqdefault.jpg\");\n                    a.innerHTML =\n                      '<div class=\"g-vid-thumb\">' +\n                        '<img src=\"' + escapeHtmlClient(thumbSrc) + '\" alt=\"' + escapeHtmlClient(v.title || \"\") + '\" loading=\"lazy\"' + (isShort ? ' onerror=\"this.onerror=null;this.src=\\\\'https://i.ytimg.com/vi/' + escapeHtmlClient(vidId) + '/mqdefault.jpg\\\\'\"' : '') + ' />' +\n                        '<span class=\"g-vid-dur' + (isShort ? ' is-short' : '') + '\">' + escapeHtmlClient(isShort ? \"Shorts\" : (v.duration || \"動画\")) + '</span>' +\n                      '</div>' +\n                      '<div class=\"g-vid-body\">' +\n                        '<div class=\"g-vid-title\">' + escapeHtmlClient(v.title || \"\") + '</div>' +\n                        '<div class=\"g-vid-meta\">' + escapeHtmlClient(metaParts.join(\" · \")) + '</div>' +\n                      '</div>';\n                    list.appendChild(a);\n                  });\n                }\n                vidContinuation = (data && data.continuation) || \"\";\n                if (!vidContinuation || added === 0) {\n                  loadMoreBtn.textContent = \"これ以上の動画はありません\";\n                  loadMoreBtn.disabled = true;\n                } else {\n                  loadMoreBtn.textContent = \"もっと表示\";\n                  loadMoreBtn.disabled = false;\n                }\n              }\n            })\n            .catch(function() {\n              loadMoreBtn.textContent = \"再試行（もっと表示）\";\n              loadMoreBtn.disabled = false;\n            });\n        });\n      }\n\n      if (mode === \"aim\") {\n        var threadEl = document.getElementById(\"g-aim-thread\");\n        var sourceListEl = document.getElementById(\"g-aim-source-list\");\n        var followupForm = document.getElementById(\"g-aim-followup-form\");\n        var followupInput = document.getElementById(\"g-aim-followup-input\");\n        var followupBtn = document.getElementById(\"g-aim-followup-btn\");\n        var conversation = [];\n\n        function renderMarkdownSafe(md) {\n          var escaped = escapeHtmlClient(md);\n          escaped = escaped.replace(/\\`\\`\\`([\\\\s\\\\S]*?)\\`\\`\\`/g, function(_, code) {\n            return \"<pre><code>\" + code.trim() + \"</code></pre>\";\n          });\n          escaped = escaped.replace(/\\`([^\\`]+)\\`/g, \"<code>$1</code>\");\n          escaped = escaped.replace(/\\\\[([^\\\\]]+)\\\\]\\\\((https?:\\\\/\\\\/[^)\\\\s]+)\\\\)/g, function(_, label, href) {\n            return '<a href=\"' + href + '\">' + label + \"</a>\";\n          });\n          escaped = escaped.replace(/\\\\*\\\\*([^*]+)\\\\*\\\\*/g, \"<strong>$1</strong>\");\n          var lines = escaped.split(/\\\\r?\\\\n/);\n          var html = [];\n          var inUl = false;\n          var inOl = false;\n          for (var i = 0; i < lines.length; i++) {\n            var line = lines[i];\n            if (/^###\\\\s+/.test(line)) {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n              html.push(\"<h3>\" + line.replace(/^###\\\\s+/, \"\") + \"</h3>\");\n            } else if (/^##\\\\s+/.test(line)) {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n              html.push(\"<h2>\" + line.replace(/^##\\\\s+/, \"\") + \"</h2>\");\n            } else if (/^#\\\\s+/.test(line)) {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n              html.push(\"<h1>\" + line.replace(/^#\\\\s+/, \"\") + \"</h1>\");\n            } else if (/^[-*]\\\\s+/.test(line)) {\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n              if (!inUl) { html.push(\"<ul>\"); inUl = true; }\n              html.push(\"<li>\" + line.replace(/^[-*]\\\\s+/, \"\") + \"</li>\");\n            } else if (/^\\\\d+\\\\.\\\\s+/.test(line)) {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (!inOl) { html.push(\"<ol>\"); inOl = true; }\n              html.push(\"<li>\" + line.replace(/^\\\\d+\\\\.\\\\s+/, \"\") + \"</li>\");\n            } else if (line.trim() === \"\") {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n            } else {\n              if (inUl) { html.push(\"</ul>\"); inUl = false; }\n              if (inOl) { html.push(\"</ol>\"); inOl = false; }\n              html.push(\"<p>\" + line + \"</p>\");\n            }\n          }\n          if (inUl) html.push(\"</ul>\");\n          if (inOl) html.push(\"</ol>\");\n          return html.join(\"\");\n        }\n\n        function updateSources(sources) {\n          if (!sourceListEl) return;\n          if (!Array.isArray(sources) || sources.length === 0) {\n            sourceListEl.innerHTML = '<div style=\"font-size:12.5px;color:#70757a;\">参照元リンクはありません。</div>';\n            return;\n          }\n          sourceListEl.innerHTML = sources.map(function(s) {\n            var domain = \"\";\n            try { domain = new URL(s.url).hostname.replace(/^www\\\\./, \"\"); } catch(e) { domain = s.url; }\n            var fav = \"https://www.google.com/s2/favicons?sz=32&domain=\" + encodeURIComponent(domain);\n            return '<a href=\"' + escapeHtmlClient(s.url) + '\" class=\"g-aim-source-card\">' +\n              '<img src=\"' + escapeHtmlClient(fav) + '\" class=\"g-aim-source-fav\" alt=\"\" onerror=\"this.style.display=\\\\'none\\\\'\" />' +\n              '<div><div class=\"g-aim-source-name\">' + escapeHtmlClient(s.title || domain) + '</div>' +\n              '<div class=\"g-aim-source-domain\">' + escapeHtmlClient(domain) + '</div></div></a>';\n          }).join(\"\");\n        }\n\n        function askAi(promptText) {\n          if (!promptText || !threadEl) return;\n          conversation.push({ role: \"user\", text: promptText });\n\n          var userDiv = document.createElement(\"div\");\n          userDiv.className = \"g-aim-user-msg\";\n          userDiv.textContent = promptText;\n          threadEl.appendChild(userDiv);\n\n          var card = document.createElement(\"div\");\n          card.className = \"g-aim-card\";\n          card.innerHTML = '<div class=\"g-aim-badge\">✨ AI モード</div>' +\n            '<div class=\"g-aim-skeleton\">' +\n            '<div class=\"g-aim-shimmer\" style=\"width:92%\"></div>' +\n            '<div class=\"g-aim-shimmer\" style=\"width:78%\"></div>' +\n            '<div class=\"g-aim-shimmer\" style=\"width:64%\"></div>' +\n            '</div>';\n          threadEl.appendChild(card);\n          if (followupBtn) followupBtn.disabled = true;\n\n          var fullAnswer = \"\";\n          var bodyEl = null;\n          var hasError = false;\n          var gotSources = false;\n\n          function appendText(delta) {\n            if (!delta) return;\n            fullAnswer += delta;\n            if (!bodyEl) {\n              card.innerHTML = '<div class=\"g-aim-badge\">✨ AI モード</div><div class=\"g-aim-body\"></div>';\n              bodyEl = card.querySelector(\".g-aim-body\");\n            }\n            if (bodyEl) {\n              bodyEl.innerHTML = renderMarkdownSafe(fullAnswer);\n            }\n          }\n\n          function showErr(msg) {\n            hasError = true;\n            card.innerHTML = '<div class=\"g-aim-badge\">✨ AI モード</div>' +\n              '<div class=\"g-aim-error\">' + escapeHtmlClient(msg || \"応答を取得できませんでした。\") + '</div>';\n          }\n\n          fetch(aiEndpoint, {\n            method: \"POST\",\n            headers: { \"Content-Type\": \"application/json\" },\n            body: JSON.stringify({ messages: conversation, hl: hl })\n          })\n            .then(function(r) {\n              var ct = (r.headers.get(\"content-type\") || \"\").toLowerCase();\n              if (!r.ok || ct.indexOf(\"application/json\") !== -1) {\n                return r.json().then(function(d) {\n                  if (!r.ok || d.error) {\n                    showErr(d.error || \"応答を取得できませんでした。\");\n                    conversation.pop();\n                    return;\n                  }\n                  appendText(d.answer || \"\");\n                  conversation.push({ role: \"model\", text: fullAnswer });\n                  updateSources(d.sources || []);\n                  gotSources = true;\n                });\n              }\n              if (!r.body || !r.body.getReader) {\n                return r.text().then(function(txt) {\n                  appendText(txt);\n                  conversation.push({ role: \"model\", text: fullAnswer });\n                  updateSources([]);\n                });\n              }\n              var reader = r.body.getReader();\n              var decoder = new TextDecoder(\"utf-8\");\n              var buffer = \"\";\n              function processLines(chunkStr) {\n                buffer += chunkStr;\n                var parts = buffer.split(/\\\\r?\\\\n/);\n                buffer = parts.pop() || \"\";\n                for (var i = 0; i < parts.length; i++) {\n                  var line = parts[i].trim();\n                  if (line.indexOf(\"data:\") !== 0) continue;\n                  var payload = line.slice(5).trim();\n                  if (!payload || payload === \"[DONE]\") continue;\n                  try {\n                    var ev = JSON.parse(payload);\n                    if (ev.type === \"chunk\" && ev.text) {\n                      appendText(ev.text);\n                    } else if (ev.type === \"sources\") {\n                      gotSources = true;\n                      updateSources(ev.sources || []);\n                    } else if (ev.type === \"error\") {\n                      showErr(ev.error);\n                    }\n                  } catch (e) {}\n                }\n              }\n              function pump() {\n                return reader.read().then(function(res) {\n                  if (res.done) {\n                    if (buffer.trim()) processLines(\"\\\\n\");\n                    if (!hasError) {\n                      if (fullAnswer) {\n                        conversation.push({ role: \"model\", text: fullAnswer });\n                      } else {\n                        showErr(\"応答を取得できませんでした。\");\n                        conversation.pop();\n                      }\n                      if (!gotSources) updateSources([]);\n                    } else {\n                      conversation.pop();\n                    }\n                    return;\n                  }\n                  processLines(decoder.decode(res.value, { stream: true }));\n                  return pump();\n                });\n              }\n              return pump();\n            })\n            .catch(function() {\n              showErr(\"通信エラーが発生しました。\");\n              conversation.pop();\n            })\n            .finally(function() {\n              if (followupBtn) followupBtn.disabled = false;\n            });\n        }\n\n        if (initialQuery) {\n          askAi(initialQuery);\n        }\n\n        if (followupForm && followupInput) {\n          followupForm.addEventListener(\"submit\", function(ev) {\n            ev.preventDefault();\n            var nextQ = followupInput.value.trim();\n            if (!nextQ) return;\n            followupInput.value = \"\";\n            askAi(nextQ);\n          });\n        }\n      }\n    })();\n  </script>\n</body>\n</html>`;\n}\n\nfunction buildIframeBridge(origin, syncUrlJson) {\n  return `\n  <script>\n    (function() {\n      var realParent = window.parent;\n      try {\n        window.onbeforeunload = null;\n        Object.defineProperty(window, 'top', { get: function() { return window; }, configurable: true });\n        Object.defineProperty(window, 'parent', { get: function() { return window; }, configurable: true });\n      } catch(e) {}\n\n      var redirectedUrl = ${syncUrlJson};\n      if (redirectedUrl) {\n        try {\n          realParent.postMessage({ type: \"IFRAME_URL_SYNC\", url: redirectedUrl }, \"*\");\n        } catch(e) {}\n      }\n\n      function extractCleanUrl(rawUrl) {\n        if (!rawUrl) return rawUrl;\n        try {\n          var parsed = new URL(rawUrl, document.baseURI || window.location.href);\n          if (parsed.pathname === \"/url\" || parsed.pathname.endsWith(\"/url\")) {\n            var target = parsed.searchParams.get(\"q\") || parsed.searchParams.get(\"url\");\n            if (target && /^https?:/i.test(target)) return target;\n          }\n          if (parsed.pathname === \"/l/\" || parsed.pathname === \"/l\") {\n            var uddg = parsed.searchParams.get(\"uddg\");\n            if (uddg && /^https?:/i.test(uddg)) return decodeURIComponent(uddg);\n          }\n          if (parsed.hostname.indexOf(\"bing.com\") !== -1 && parsed.pathname.indexOf(\"/ck/a\") !== -1) {\n            var u = parsed.searchParams.get(\"u\");\n            if (u && u.indexOf(\"a1\") === 0) {\n              var b64 = u.slice(2).replace(/-/g, \"+\").replace(/_/g, \"/\");\n              while (b64.length % 4) b64 += \"=\";\n              var bin = atob(b64);\n              var bytes = new Uint8Array(bin.length);\n              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);\n              var decoded = new TextDecoder().decode(bytes);\n              if (/^https?:/i.test(decoded)) return decoded;\n              if (decoded.indexOf(\"/\") === 0) return \"https://www.bing.com\" + decoded;\n            }\n          }\n          return parsed.toString();\n        } catch(e) {}\n        return rawUrl;\n      }\n\n      function navigateParent(cleanUrl) {\n        if (!cleanUrl) return;\n        try {\n          realParent.postMessage({ type: \"IFRAME_NAVIGATE\", url: cleanUrl }, \"*\");\n        } catch(e) {}\n      }\n\n      window.addEventListener(\"click\", function(e) {\n        var curr = e.target;\n        var anchor = null;\n        while (curr && curr !== document && curr !== document.body) {\n          if (curr.tagName === \"A\") { anchor = curr; break; }\n          curr = curr.parentElement;\n        }\n        if (anchor) {\n          anchor.target = \"_self\";\n          var rawHref = anchor.getAttribute(\"href\") || anchor.href;\n          if (rawHref && rawHref.indexOf(\"javascript:\") !== 0 && rawHref.indexOf(\"#\") !== 0) {\n            var fullHref = anchor.href || rawHref;\n            var cleanHref = extractCleanUrl(fullHref);\n            if (cleanHref && /^https?:/i.test(cleanHref)) {\n              navigateParent(cleanHref);\n              e.preventDefault();\n              e.stopPropagation();\n              if (e.stopImmediatePropagation) e.stopImmediatePropagation();\n              return false;\n            }\n          }\n        }\n      }, true);\n\n      window.open = function(url) {\n        if (url) navigateParent(extractCleanUrl(url));\n        return null;\n      };\n\n      window.addEventListener(\"submit\", function(e) {\n        var form = e.target;\n        if (!form || form.tagName !== \"FORM\" || form.hasAttribute(\"data-no-intercept\")) return;\n        form.target = \"_self\";\n        var method = (form.method || \"get\").toLowerCase();\n        var rawAction = form.getAttribute(\"action\");\n        var baseUri = document.baseURI || window.location.href;\n        var targetUrlObj;\n        try {\n          if (rawAction && rawAction.trim() !== \"\") {\n            targetUrlObj = new URL(rawAction, baseUri);\n          } else {\n            var cur = new URL(baseUri);\n            targetUrlObj = new URL(cur.origin + cur.pathname);\n          }\n        } catch(err) {\n          return;\n        }\n\n        var isDdgForm = method === \"post\" && /duckduckgo\\.com\\/(html|lite)/i.test(targetUrlObj.toString());\n        if (method === \"get\" || isDdgForm) {\n          try {\n            var formData = new FormData(form);\n            var seenKeys = {};\n            formData.forEach(function(_, key) {\n              if (key && !seenKeys[key]) {\n                targetUrlObj.searchParams.delete(key);\n                seenKeys[key] = true;\n              }\n            });\n            formData.forEach(function(val, key) {\n              if (key && typeof val === \"string\") {\n                targetUrlObj.searchParams.append(key, val);\n              }\n            });\n            targetUrlObj.searchParams.delete(\"igu\");\n            var cleanFullUrl = extractCleanUrl(targetUrlObj.toString());\n            navigateParent(cleanFullUrl);\n            e.preventDefault();\n            e.stopPropagation();\n            if (e.stopImmediatePropagation) e.stopImmediatePropagation();\n            return false;\n          } catch(err) {}\n        }\n      }, true);\n    })();\n  </script>`;\n}\n\nfunction isForbiddenProxyHost(hostname) {\n  const host = String(hostname || \"\").toLowerCase().replace(/^\\[|\\]$/g, \"\");\n  if (!host) return true;\n  if (\n    host === \"localhost\" ||\n    host === \"::1\" ||\n    host === \"0.0.0.0\" ||\n    host.endsWith(\".local\") ||\n    host.endsWith(\".internal\")\n  ) {\n    return true;\n  }\n  if (/^127\\./.test(host) || /^10\\./.test(host) || /^192\\.168\\./.test(host) || /^169\\.254\\./.test(host)) {\n    return true;\n  }\n  const m172 = host.match(/^172\\.(\\d+)\\./);\n  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) {\n    return true;\n  }\n  if (/^(fc|fd|fe80):/i.test(host)) {\n    return true;\n  }\n  return false;\n}\n\nfunction toModuleProxyUrl(absUrl, moduleProxyPrefix) {\n  try {\n    const u = new URL(absUrl);\n    if (u.protocol !== \"http:\" && u.protocol !== \"https:\") return null;\n    const proto = u.protocol.slice(0, -1);\n    return `${moduleProxyPrefix}${proto}/${u.host}${u.pathname}${u.search}${u.hash}`;\n  } catch {\n    return null;\n  }\n}\n\nfunction rewriteCssUrls(css, baseUrl, proxyPrefix) {\n  let out = css.replace(/@import\\s+(?:\"([^\"]+)\"|'([^']+)')/gi, (full, q1, q2) => {\n    const raw = (q1 ?? q2 ?? \"\").trim();\n    if (!raw || /^(data:|blob:|#|var\\()/i.test(raw) || raw.includes(\"/proxy?url=\") || raw.includes(\"/m/\")) return full;\n    try {\n      const abs = new URL(raw, baseUrl).toString();\n      return `@import \"${proxyPrefix}${encodeURIComponent(abs)}\"`;\n    } catch {\n      return full;\n    }\n  });\n  out = out.replace(/url\\(\\s*(?:\"([^\"]*)\"|'([^']*)'|([^)\"'\\s]+))\\s*\\)/gi, (full, q1, q2, q3) => {\n    const raw = (q1 ?? q2 ?? q3 ?? \"\").trim();\n    if (!raw || /^(data:|blob:|#|var\\()/i.test(raw) || raw.includes(\"/proxy?url=\") || raw.includes(\"/m/\")) return full;\n    try {\n      const abs = new URL(raw, baseUrl).toString();\n      return `url(\"${proxyPrefix}${encodeURIComponent(abs)}\")`;\n    } catch {\n      return full;\n    }\n  });\n  return out;\n}\n\nfunction rewriteSrcsetAttr(rawSrcset, baseUrl, proxyPrefix) {\n  const sentinel = \"\\u0000SRCSET_SPLIT\\u0000\";\n  return rawSrcset\n    .replace(/(\\s+\\d+(?:\\.\\d+)?[wx])\\s*,\\s*/gi, `$1${sentinel}`)\n    .replace(/,\\s+/g, sentinel)\n    .split(sentinel)\n    .map((part) => {\n      const trimmed = part.trim();\n      if (!trimmed) return \"\";\n      const spaceIdx = trimmed.search(/\\s/);\n      const urlPart = spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx);\n      const descPart = spaceIdx === -1 ? \"\" : trimmed.slice(spaceIdx);\n      if (!urlPart || /^(data:|blob:|javascript:|#)/i.test(urlPart) || urlPart.includes(\"/proxy?url=\")) {\n        return trimmed;\n      }\n      try {\n        const abs = new URL(decodeHtmlEntities(urlPart), baseUrl).toString();\n        return `${proxyPrefix}${encodeURIComponent(abs)}${descPart}`;\n      } catch {\n        return trimmed;\n      }\n    })\n    .filter(Boolean)\n    .join(\", \");\n}\n\nfunction rewriteEsModuleSpecifiers(code, baseUrl, moduleProxyPrefix, rewriteRelative = false) {\n  const mapSpec = (rawSpec) => {\n    const spec = String(rawSpec || \"\").trim();\n    if (\n      !spec ||\n      /^(?:data:|blob:|javascript:|node:|#)/i.test(spec) ||\n      spec.includes(\"/proxy?url=\") ||\n      spec.includes(\"/api/m/\") ||\n      spec.includes(\"/m/\")\n    ) {\n      return rawSpec;\n    }\n    const isRootOrHttp =\n      spec.startsWith(\"/\") || spec.startsWith(\"http://\") || spec.startsWith(\"https://\");\n    const isDotRelative = spec.startsWith(\"./\") || spec.startsWith(\"../\");\n    if (!isRootOrHttp && !(rewriteRelative && isDotRelative)) {\n      return rawSpec;\n    }\n    try {\n      const abs = new URL(spec, baseUrl).toString();\n      return toModuleProxyUrl(abs, moduleProxyPrefix) || rawSpec;\n    } catch {\n      return rawSpec;\n    }\n  };\n\n  let out = code;\n  out = out.replace(\n    /(^|[;}\\r\\n])([ \\t]*import[ \\t]*)([\"'])([^\"'\\r\\n]+)\\3/g,\n    (_full, lead, kw, quote, spec) => `${lead}${kw}${quote}${mapSpec(spec)}${quote}`\n  );\n  out = out.replace(\n    /(^|[;}\\r\\n])([ \\t]*(?:import|export)\\b(?:[^{};\\r\\n\"']|\\{[^}]*\\})*\\bfrom[ \\t]*)([\"'])([^\"'\\r\\n]+)\\3/g,\n    (_full, lead, clause, quote, spec) => `${lead}${clause}${quote}${mapSpec(spec)}${quote}`\n  );\n  out = out.replace(\n    /(^|[^.\\w$])(\\bimport\\s*\\(\\s*)([\"'])([^\"'\\r\\n]+)\\3(\\s*(?:,|\\)))/g,\n    (_full, lead, fn, quote, spec, tail) => `${lead}${fn}${quote}${mapSpec(spec)}${quote}${tail}`\n  );\n  out = out.replace(\n    /(^|[^.\\w$])([a-zA-Z_$][\\w$]*\\.ir\\(\\s*)([\"'])(\\/[^\"'\\r\\n]+)\\3(\\s*\\))/g,\n    (_full, lead, fn, quote, spec, tail) => `${lead}${fn}${quote}${mapSpec(spec)}${quote}${tail}`\n  );\n  if (out.includes(\"__reactRouterManifest\")) {\n    out = out.replace(\n      /([\"'])(\\/(?:cdn|assets|_next|static|build)\\/[^\"'\\r\\n]+\\.(?:m?js|css)(?:\\?[^\"'\\r\\n]*)?)\\1/g,\n      (_full, quote, spec) => `${quote}${mapSpec(spec)}${quote}`\n    );\n  }\n  return out;\n}\n\nfunction rewriteWindowTopRefs(code) {\n  if (!code || !code.includes(\".top\")) return code;\n  const len = code.length;\n  let out = \"\";\n  let chunkStart = 0;\n  let i = 0;\n  let canRegex = true;\n  let prevChar = \"\";\n  const tplStack = [];\n\n  const reRegexPrefix = /[=(,:!&|?{};~^+\\-*%<>[\\n]/;\n  const kwRe = /\\b(?:return|case|throw|in|of|typeof|void|delete|await|yield|new|else|do)$/;\n  const replaceSegment = (seg) =>\n    seg.replace(\n      /(?<![.\\w$])(?:window|globalThis)(?:\\s*\\?\\s*)?\\.top(?![\\w$])(?!\\s*=(?![=>]))/g,\n      \"(window.__ABOARD_TAB_ROOT_WIN__||window.top)\"\n    );\n\n  const skipQuoted = (q) => {\n    i++;\n    while (i < len) {\n      const ch = code[i];\n      if (ch === \"\\\\\") {\n        i += 2;\n        continue;\n      }\n      if (ch === q) {\n        i++;\n        break;\n      }\n      i++;\n    }\n    canRegex = false;\n    prevChar = q;\n  };\n\n  const skipTemplateText = () => {\n    while (i < len) {\n      const ch = code[i];\n      if (ch === \"\\\\\") {\n        i += 2;\n        continue;\n      }\n      if (ch === \"`\") {\n        i++;\n        canRegex = false;\n        prevChar = \"`\";\n        return;\n      }\n      if (ch === \"$\" && code[i + 1] === \"{\") {\n        i += 2;\n        out += code.slice(chunkStart, i);\n        chunkStart = i;\n        tplStack.push(0);\n        canRegex = true;\n        prevChar = \"{\";\n        return;\n      }\n      i++;\n    }\n  };\n\n  while (i < len) {\n    const ch = code[i];\n    if (ch === '\"' || ch === \"'\") {\n      out += replaceSegment(code.slice(chunkStart, i));\n      const litStart = i;\n      skipQuoted(ch);\n      out += code.slice(litStart, i);\n      chunkStart = i;\n      continue;\n    }\n    if (ch === \"`\") {\n      out += replaceSegment(code.slice(chunkStart, i));\n      const tplStart = i;\n      i++;\n      chunkStart = tplStart;\n      skipTemplateText();\n      if (i > chunkStart) {\n        out += code.slice(chunkStart, i);\n        chunkStart = i;\n      }\n      continue;\n    }\n    if (ch === \"/\") {\n      const next = code[i + 1];\n      if (next === \"/\") {\n        out += replaceSegment(code.slice(chunkStart, i));\n        const cStart = i;\n        i += 2;\n        while (i < len && code[i] !== \"\\n\" && code[i] !== \"\\r\") i++;\n        out += code.slice(cStart, i);\n        chunkStart = i;\n        continue;\n      }\n      if (next === \"*\") {\n        out += replaceSegment(code.slice(chunkStart, i));\n        const cStart = i;\n        i += 2;\n        while (i < len && !(code[i] === \"*\" && code[i + 1] === \"/\")) i++;\n        if (i < len) i += 2;\n        out += code.slice(cStart, i);\n        chunkStart = i;\n        continue;\n      }\n      if (canRegex) {\n        out += replaceSegment(code.slice(chunkStart, i));\n        const rStart = i;\n        i++;\n        let inClass = false;\n        while (i < len) {\n          const rc = code[i];\n          if (rc === \"\\\\\") {\n            i += 2;\n            continue;\n          }\n          if (rc === \"[\") inClass = true;\n          else if (rc === \"]\" && inClass) inClass = false;\n          else if (rc === \"/\" && !inClass) {\n            i++;\n            break;\n          } else if (rc === \"\\n\" || rc === \"\\r\") break;\n          i++;\n        }\n        while (i < len && /[a-z]/i.test(code[i])) i++;\n        out += code.slice(rStart, i);\n        chunkStart = i;\n        canRegex = false;\n        prevChar = \"/\";\n        continue;\n      }\n    }\n    if (tplStack.length > 0) {\n      if (ch === \"{\") {\n        tplStack[tplStack.length - 1]++;\n      } else if (ch === \"}\") {\n        if (tplStack[tplStack.length - 1] === 0) {\n          out += replaceSegment(code.slice(chunkStart, i));\n          i++;\n          out += \"}\";\n          tplStack.pop();\n          chunkStart = i;\n          skipTemplateText();\n          if (i > chunkStart) {\n            out += code.slice(chunkStart, i);\n            chunkStart = i;\n          }\n          continue;\n        } else {\n          tplStack[tplStack.length - 1]--;\n        }\n      }\n    }\n    if (!/\\s/.test(ch)) {\n      if (ch === \"+\" && code[i + 1] === \"+\") {\n        i += 2;\n        canRegex = false;\n        prevChar = \"+\";\n        continue;\n      }\n      if (ch === \"-\" && code[i + 1] === \"-\") {\n        i += 2;\n        canRegex = false;\n        prevChar = \"-\";\n        continue;\n      }\n      if (reRegexPrefix.test(ch)) {\n        canRegex = true;\n        prevChar = ch;\n      } else if (/[a-zA-Z_$]/.test(ch)) {\n        let j = i + 1;\n        while (j < len && /[\\w$]/.test(code[j])) j++;\n        const word = code.slice(i, j);\n        canRegex = prevChar !== \".\" && kwRe.test(word);\n        prevChar = word[word.length - 1] || ch;\n        i = j;\n        continue;\n      } else {\n        canRegex = false;\n        prevChar = ch;\n      }\n    }\n    i++;\n  }\n  if (chunkStart < len) {\n    out += replaceSegment(code.slice(chunkStart));\n  }\n  return out;\n}\n\nfunction extractSetCookieEntries(headers, fallbackUrl) {\n  const results = [];\n  let rawCookies = [];\n  try {\n    if (typeof headers.getSetCookie === \"function\") {\n      rawCookies = headers.getSetCookie() || [];\n    }\n  } catch {}\n  if (rawCookies.length === 0) {\n    const single = headers.get(\"set-cookie\");\n    if (single) rawCookies = [single];\n  }\n  let baseDomain = \"\";\n  try {\n    baseDomain = new URL(fallbackUrl).hostname.toLowerCase();\n  } catch {}\n\n  for (const raw of rawCookies) {\n    if (!raw) continue;\n    const parts = raw.split(\";\");\n    const first = (parts[0] || \"\").trim();\n    const eqIdx = first.indexOf(\"=\");\n    if (eqIdx <= 0) continue;\n    const name = first.slice(0, eqIdx).trim();\n    const value = first.slice(eqIdx + 1).trim();\n    if (!name) continue;\n\n    let domain = baseDomain;\n    let hostOnly = true;\n    let path = \"/\";\n    let httpOnly = false;\n    let expiresAt = null;\n\n    for (let i = 1; i < parts.length; i++) {\n      const attr = parts[i].trim();\n      if (!attr) continue;\n      const attrEq = attr.indexOf(\"=\");\n      const attrName = (attrEq === -1 ? attr : attr.slice(0, attrEq)).trim().toLowerCase();\n      const attrVal = attrEq === -1 ? \"\" : attr.slice(attrEq + 1).trim();\n      if (attrName === \"domain\" && attrVal) {\n        domain = attrVal.replace(/^\\.+/, \"\").toLowerCase();\n        hostOnly = false;\n      } else if (attrName === \"path\" && attrVal) {\n        path = attrVal.startsWith(\"/\") ? attrVal : \"/\";\n      } else if (attrName === \"httponly\") {\n        httpOnly = true;\n      } else if (attrName === \"max-age\" && attrVal !== \"\") {\n        const secs = Number(attrVal);\n        if (!Number.isNaN(secs)) {\n          expiresAt = secs <= 0 ? 0 : Date.now() + secs * 1000;\n        }\n      } else if (attrName === \"expires\" && attrVal && expiresAt === null) {\n        const ts = Date.parse(attrVal);\n        if (!Number.isNaN(ts)) {\n          expiresAt = ts;\n        }\n      }\n    }\n    if (!domain) continue;\n    results.push({ name, value, domain, hostOnly, path, httpOnly, expiresAt });\n  }\n  return results;\n}\n\nfunction buildSpaProxyRuntimeScript(finalUrl, proxyPrefix, moduleProxyPrefix, syncUrlJson, initialCookiesJson = \"[]\") {\n  return `\n  <script>\n    (function() {\n      var VIRTUAL_URL = ${JSON.stringify(finalUrl)};\n      var PROXY_PREFIX = ${JSON.stringify(proxyPrefix)};\n      var MODULE_PROXY_PREFIX = ${JSON.stringify(moduleProxyPrefix)};\n      var realTop = window.parent;\n      var hasAboardHost = false;\n      var isPortalFrame = false;\n      var tabRootWin = null;\n      try {\n        var walkWin = window;\n        for (var wd = 0; wd < 10; wd++) {\n          if (!walkWin.parent || walkWin.parent === walkWin) break;\n          try {\n            if (walkWin.parent.__ABOARD_HOST__) {\n              realTop = walkWin.parent;\n              hasAboardHost = true;\n              isPortalFrame = wd === 0;\n              break;\n            }\n          } catch(walkErr) {\n            break;\n          }\n          walkWin = walkWin.parent;\n        }\n        if (!hasAboardHost && window.parent === window.top && window.parent !== window) {\n          realTop = window.parent;\n          isPortalFrame = true;\n        }\n      } catch(e) {\n        realTop = window.parent;\n        isPortalFrame = false;\n      }\n\n      if (isPortalFrame) {\n        window.__ABOARD_TAB_ROOT__ = true;\n        tabRootWin = window;\n      } else {\n        try {\n          var rw = window;\n          var lastSafeWin = window;\n          for (var rd = 0; rd < 10; rd++) {\n            if (!rw.__ABOARD_HOST__) lastSafeWin = rw;\n            if (rw.__ABOARD_TAB_ROOT__) {\n              tabRootWin = rw;\n              break;\n            }\n            if (!rw.parent || rw.parent === rw) break;\n            try {\n              if (rw.parent.__ABOARD_HOST__) break;\n            } catch(pe) {\n              break;\n            }\n            rw = rw.parent;\n          }\n          if (!tabRootWin) tabRootWin = lastSafeWin;\n        } catch(re) {\n          tabRootWin = window;\n        }\n      }\n\n      window.__ABOARD_TAB_ROOT_WIN__ = tabRootWin || window;\n      window.__ABOARD_VIRTUAL_URL__ = VIRTUAL_URL;\n\n      var targetObj = new URL(VIRTUAL_URL);\n      var proxyOrigin = window.location.origin;\n\n      var nativeReplaceState = window.history.replaceState.bind(window.history);\n      var nativePushState = window.history.pushState.bind(window.history);\n\n      try {\n        var desiredRel = targetObj.pathname + targetObj.search + targetObj.hash;\n        if ((window.location.pathname + window.location.search + window.location.hash) !== desiredRel) {\n          nativeReplaceState(window.history.state, \"\", proxyOrigin + desiredRel);\n        }\n      } catch(e) {}\n\n      try {\n        window.onbeforeunload = null;\n      } catch(e) {}\n\n      try {\n        if (navigator.serviceWorker && navigator.serviceWorker.register) {\n          navigator.serviceWorker.register = function() {\n            return Promise.reject(new Error(\"ServiceWorker disabled in proxy\"));\n          };\n        }\n      } catch(e) {}\n\n      function getVirtualUrlObj() {\n        try {\n          return new URL(window.__ABOARD_VIRTUAL_URL__ || VIRTUAL_URL);\n        } catch(e) {\n          return targetObj;\n        }\n      }\n\n      function isAlreadyProxiedPath(pathname) {\n        return (\n          pathname === \"/api/proxy\" ||\n          pathname === \"/proxy\" ||\n          pathname.indexOf(\"/api/m/\") === 0 ||\n          pathname.indexOf(\"/m/\") === 0 ||\n          pathname.indexOf(\"/api/youtube/\") === 0 ||\n          pathname.indexOf(\"/youtube/\") === 0 ||\n          pathname.indexOf(\"/api/google-\") === 0 ||\n          pathname.indexOf(\"/google-\") === 0 ||\n          pathname.indexOf(\"/api/ai-mode\") === 0 ||\n          pathname === \"/ai-mode\"\n        );\n      }\n\n      function resolveVirtualTarget(rawUrl) {\n        var cur = getVirtualUrlObj();\n        var str = String(rawUrl || \"\").trim();\n        if (!str) return null;\n        if (/^(data:|blob:|javascript:|mailto:|tel:|about:|ws:|wss:|#)/i.test(str)) return null;\n        if (str.indexOf(\"/api/proxy?url=\") !== -1 || str.indexOf(\"/proxy?url=\") !== -1) return null;\n        if (str.indexOf(\"/api/m/http\") !== -1 || str.indexOf(\"/m/http\") !== -1) return null;\n        var resolved = new URL(str, cur.toString());\n        if (resolved.origin === proxyOrigin) {\n          if (isAlreadyProxiedPath(resolved.pathname)) return null;\n          resolved = new URL(resolved.pathname + resolved.search + resolved.hash, cur.origin);\n        }\n        if (resolved.protocol !== \"http:\" && resolved.protocol !== \"https:\") return null;\n        if (\n          resolved.hostname === \"challenges.cloudflare.com\" ||\n          resolved.hostname === \"hcaptcha.com\" ||\n          resolved.hostname.slice(-13) === \".hcaptcha.com\" ||\n          resolved.hostname === \"recaptcha.net\" ||\n          resolved.hostname === \"www.recaptcha.net\" ||\n          (resolved.hostname === \"www.google.com\" && resolved.pathname.indexOf(\"/recaptcha\") === 0)\n        ) {\n          return null;\n        }\n        return resolved;\n      }\n\n      function toProxiedUrl(rawUrl, forModule) {\n        try {\n          var resolved = resolveVirtualTarget(rawUrl);\n          if (!resolved) return rawUrl;\n          if (forModule) {\n            var proto = resolved.protocol.slice(0, -1);\n            var modBase = MODULE_PROXY_PREFIX.indexOf(\"http\") === 0 ? MODULE_PROXY_PREFIX : (proxyOrigin + MODULE_PROXY_PREFIX);\n            return modBase + proto + \"/\" + resolved.host + resolved.pathname + resolved.search + resolved.hash;\n          }\n          var pfx = PROXY_PREFIX.indexOf(\"http\") === 0 ? PROXY_PREFIX : (proxyOrigin + PROXY_PREFIX);\n          return pfx + encodeURIComponent(resolved.toString());\n        } catch(e) {\n          return rawUrl;\n        }\n      }\n\n      function wrapHistory(nativeFn) {\n        return function(state, title, url) {\n          if (url === undefined || url === null || url === \"\") {\n            return nativeFn(state, title, url);\n          }\n          try {\n            var cur = getVirtualUrlObj();\n            var resolved = new URL(String(url), cur.toString());\n            if (resolved.origin === proxyOrigin && !isAlreadyProxiedPath(resolved.pathname)) {\n              resolved = new URL(resolved.pathname + resolved.search + resolved.hash, cur.origin);\n            }\n            window.__ABOARD_VIRTUAL_URL__ = resolved.toString();\n            var baseEl = document.querySelector(\"base\");\n            if (baseEl) baseEl.setAttribute(\"href\", window.__ABOARD_VIRTUAL_URL__);\n            if (isPortalFrame) {\n              try {\n                realTop.postMessage({ type: \"IFRAME_URL_SYNC\", url: window.__ABOARD_VIRTUAL_URL__ }, \"*\");\n              } catch(e) {}\n            }\n            return nativeFn(state, title, proxyOrigin + resolved.pathname + resolved.search + resolved.hash);\n          } catch(err) {\n            return nativeFn(state, title, url);\n          }\n        };\n      }\n\n      try {\n        window.history.pushState = wrapHistory(nativePushState);\n        window.history.replaceState = wrapHistory(nativeReplaceState);\n      } catch(e) {}\n\n      var redirectedUrl = ${syncUrlJson};\n      if (redirectedUrl && isPortalFrame) {\n        try {\n          realTop.postMessage({ type: \"IFRAME_URL_SYNC\", url: redirectedUrl }, \"*\");\n        } catch(e) {}\n      }\n\n      var COOKIE_STORAGE_KEY = \"__aboard_cookie_jar_v1__\";\n      var cookieJar = [];\n      try {\n        if (hasAboardHost && realTop && Array.isArray(realTop.__ABOARD_COOKIE_JAR__)) {\n          cookieJar = realTop.__ABOARD_COOKIE_JAR__;\n        } else if (typeof sessionStorage !== \"undefined\") {\n          var savedJar = sessionStorage.getItem(COOKIE_STORAGE_KEY);\n          if (savedJar) {\n            var parsedJar = JSON.parse(savedJar);\n            if (Array.isArray(parsedJar)) cookieJar = parsedJar;\n          }\n        }\n      } catch(e) {}\n\n      function saveCookieJar() {\n        var now = Date.now();\n        cookieJar = cookieJar.filter(function(c) {\n          return c && c.name && (c.expiresAt === null || c.expiresAt === undefined || c.expiresAt > now);\n        });\n        try {\n          if (hasAboardHost && realTop) realTop.__ABOARD_COOKIE_JAR__ = cookieJar;\n        } catch(e) {}\n        try {\n          if (typeof sessionStorage !== \"undefined\") {\n            sessionStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(cookieJar));\n          }\n        } catch(e) {}\n      }\n\n      function domainMatchesCookie(host, cookie) {\n        if (!host || !cookie || !cookie.domain) return false;\n        var h = host.toLowerCase();\n        var d = cookie.domain.toLowerCase();\n        if (cookie.hostOnly) return h === d;\n        return h === d || (h.length > d.length && h.slice(-(d.length + 1)) === \".\" + d);\n      }\n\n      function pathMatchesCookie(reqPath, cookiePath) {\n        var rp = reqPath || \"/\";\n        var cp = cookiePath || \"/\";\n        if (cp === \"/\" || rp === cp) return true;\n        if (rp.indexOf(cp) !== 0) return false;\n        return cp.charAt(cp.length - 1) === \"/\" || rp.charAt(cp.length) === \"/\";\n      }\n\n      function upsertCookie(entry) {\n        if (!entry || !entry.name || !entry.domain) return;\n        var now = Date.now();\n        cookieJar = cookieJar.filter(function(c) {\n          return !(c.name === entry.name && c.domain === entry.domain && c.path === entry.path);\n        });\n        if (entry.expiresAt === null || entry.expiresAt === undefined || entry.expiresAt > now) {\n          cookieJar.push(entry);\n        }\n      }\n\n      function ingestCookieList(list) {\n        if (!Array.isArray(list) || list.length === 0) return;\n        for (var i = 0; i < list.length; i++) {\n          upsertCookie(list[i]);\n        }\n        saveCookieJar();\n      }\n\n      function getCookieHeaderForUrl(urlObj, includeHttpOnly) {\n        if (!urlObj) return \"\";\n        var now = Date.now();\n        var host = (urlObj.hostname || \"\").toLowerCase();\n        var reqPath = urlObj.pathname || \"/\";\n        var matched = [];\n        for (var i = 0; i < cookieJar.length; i++) {\n          var c = cookieJar[i];\n          if (!c || !c.name) continue;\n          if (c.expiresAt !== null && c.expiresAt !== undefined && c.expiresAt <= now) continue;\n          if (!includeHttpOnly && c.httpOnly) continue;\n          if (domainMatchesCookie(host, c) && pathMatchesCookie(reqPath, c.path)) {\n            matched.push(c);\n          }\n        }\n        matched.sort(function(a, b) {\n          return (b.path || \"/\").length - (a.path || \"/\").length;\n        });\n        return matched.map(function(c) { return c.name + \"=\" + c.value; }).join(\"; \");\n      }\n\n      try {\n        ingestCookieList(${initialCookiesJson});\n      } catch(e) {}\n\n      try {\n        if (typeof Document !== \"undefined\" && Document.prototype) {\n          var cookieDesc = Object.getOwnPropertyDescriptor(Document.prototype, \"cookie\");\n          if (cookieDesc && cookieDesc.configurable) {\n            Object.defineProperty(Document.prototype, \"cookie\", {\n              configurable: true,\n              enumerable: cookieDesc.enumerable,\n              get: function() {\n                return getCookieHeaderForUrl(getVirtualUrlObj(), false);\n              },\n              set: function(rawCookieStr) {\n                try {\n                  var curUrl = getVirtualUrlObj();\n                  var parts = String(rawCookieStr || \"\").split(\";\");\n                  var first = (parts[0] || \"\").trim();\n                  var eq = first.indexOf(\"=\");\n                  if (eq <= 0) return;\n                  var name = first.slice(0, eq).trim();\n                  var value = first.slice(eq + 1).trim();\n                  if (!name) return;\n                  var domain = curUrl.hostname.toLowerCase();\n                  var hostOnly = true;\n                  var path = \"/\";\n                  var expiresAt = null;\n                  for (var i = 1; i < parts.length; i++) {\n                    var attr = parts[i].trim();\n                    if (!attr) continue;\n                    var aeq = attr.indexOf(\"=\");\n                    var an = (aeq === -1 ? attr : attr.slice(0, aeq)).trim().toLowerCase();\n                    var av = aeq === -1 ? \"\" : attr.slice(aeq + 1).trim();\n                    if (an === \"domain\" && av) {\n                      domain = av.replace(/^\\\\.+/, \"\").toLowerCase();\n                      hostOnly = false;\n                    } else if (an === \"path\" && av) {\n                      path = av.charAt(0) === \"/\" ? av : \"/\";\n                    } else if (an === \"max-age\" && av !== \"\") {\n                      var secs = Number(av);\n                      if (!isNaN(secs)) expiresAt = secs <= 0 ? 0 : Date.now() + secs * 1000;\n                    } else if (an === \"expires\" && av && expiresAt === null) {\n                      var ts = Date.parse(av);\n                      if (!isNaN(ts)) expiresAt = ts;\n                    }\n                  }\n                  upsertCookie({\n                    name: name,\n                    value: value,\n                    domain: domain,\n                    hostOnly: hostOnly,\n                    path: path,\n                    httpOnly: false,\n                    expiresAt: expiresAt\n                  });\n                  saveCookieJar();\n                } catch(e) {}\n              }\n            });\n          }\n        }\n      } catch(e) {}\n\n      // Hook Document.prototype.referrer so nested iframes see their parent virtual URL (not proxyOrigin)\n      try {\n        if (typeof Document !== \"undefined\" && Document.prototype) {\n          var refDesc = Object.getOwnPropertyDescriptor(Document.prototype, \"referrer\");\n          if (refDesc && refDesc.get && refDesc.configurable) {\n            Object.defineProperty(Document.prototype, \"referrer\", {\n              configurable: true,\n              enumerable: refDesc.enumerable,\n              get: function() {\n                var nativeRef = \"\";\n                try { nativeRef = refDesc.get.call(this) || \"\"; } catch(re) {}\n                try {\n                  if (!isPortalFrame && window.parent && window.parent !== window) {\n                    var parentVirt = window.parent.__ABOARD_VIRTUAL_URL__;\n                    if (parentVirt && (!nativeRef || nativeRef.indexOf(proxyOrigin) === 0)) {\n                      return parentVirt;\n                    }\n                  }\n                  if (nativeRef && nativeRef.indexOf(proxyOrigin) === 0) {\n                    return unwrapProxiedUrl(nativeRef) === nativeRef ? \"\" : unwrapProxiedUrl(nativeRef);\n                  }\n                } catch(e) {}\n                return nativeRef;\n              }\n            });\n          }\n        }\n      } catch(e) {}\n\n      // Hook MessageEvent.prototype.origin & Window.prototype.postMessage for cross-frame virtual origin checks\n      try {\n        if (typeof MessageEvent !== \"undefined\" && MessageEvent.prototype) {\n          var msgOriginDesc = Object.getOwnPropertyDescriptor(MessageEvent.prototype, \"origin\");\n          if (msgOriginDesc && msgOriginDesc.get && msgOriginDesc.configurable) {\n            Object.defineProperty(MessageEvent.prototype, \"origin\", {\n              configurable: true,\n              enumerable: msgOriginDesc.enumerable,\n              get: function() {\n                var realOrigin = msgOriginDesc.get.call(this);\n                try {\n                  if (\n                    realOrigin === proxyOrigin &&\n                    this.source &&\n                    this.source !== window &&\n                    !this.source.__ABOARD_HOST__ &&\n                    this.source.__ABOARD_VIRTUAL_URL__\n                  ) {\n                    return new URL(this.source.__ABOARD_VIRTUAL_URL__).origin;\n                  }\n                } catch(e) {}\n                return realOrigin;\n              }\n            });\n          }\n        }\n      } catch(e) {}\n\n      try {\n        var pmHost =\n          typeof Window !== \"undefined\" && Window.prototype && Object.getOwnPropertyDescriptor(Window.prototype, \"postMessage\")\n            ? Window.prototype\n            : window;\n        var pmDesc = Object.getOwnPropertyDescriptor(pmHost, \"postMessage\");\n        if (pmDesc && typeof pmDesc.value === \"function\" && (pmDesc.writable || pmDesc.configurable)) {\n          var nativePostMessage = pmDesc.value;\n          var wrappedPostMessage = function(message, targetOriginOrOpts, transfer) {\n            try {\n              var virt = this && this.__ABOARD_VIRTUAL_URL__;\n              if (virt) {\n                var virtOrigin = new URL(virt).origin;\n                if (typeof targetOriginOrOpts === \"string\" && targetOriginOrOpts !== \"*\" && targetOriginOrOpts !== \"/\") {\n                  var wantOrigin = new URL(targetOriginOrOpts, virt).origin;\n                  if (wantOrigin === virtOrigin && wantOrigin !== proxyOrigin) {\n                    if (arguments.length >= 3 && transfer !== undefined) {\n                      return nativePostMessage.call(this, message, proxyOrigin, transfer);\n                    }\n                    return nativePostMessage.call(this, message, proxyOrigin);\n                  }\n                } else if (\n                  targetOriginOrOpts &&\n                  typeof targetOriginOrOpts === \"object\" &&\n                  typeof targetOriginOrOpts.targetOrigin === \"string\"\n                ) {\n                  var toStr = targetOriginOrOpts.targetOrigin;\n                  if (toStr !== \"*\" && toStr !== \"/\") {\n                    var wantOptOrigin = new URL(toStr, virt).origin;\n                    if (wantOptOrigin === virtOrigin && wantOptOrigin !== proxyOrigin) {\n                      var nextOpts = Object.assign({}, targetOriginOrOpts, { targetOrigin: proxyOrigin });\n                      return nativePostMessage.call(this, message, nextOpts);\n                    }\n                  }\n                }\n              }\n            } catch(e) {}\n            if (arguments.length <= 1) return nativePostMessage.call(this, message);\n            if (arguments.length === 2 || transfer === undefined) {\n              return nativePostMessage.call(this, message, targetOriginOrOpts);\n            }\n            return nativePostMessage.call(this, message, targetOriginOrOpts, transfer);\n          };\n          if (pmDesc.configurable) {\n            Object.defineProperty(pmHost, \"postMessage\", {\n              configurable: true,\n              enumerable: pmDesc.enumerable,\n              writable: true,\n              value: wrappedPostMessage\n            });\n          } else {\n            pmHost.postMessage = wrappedPostMessage;\n          }\n        }\n      } catch(e) {}\n\n      if (typeof window.fetch === \"function\") {\n        var nativeFetch = window.fetch.bind(window);\n        window.fetch = function(input, init) {\n          try {\n            var rawUrl = typeof input === \"string\" ? input : (input && typeof input.url === \"string\" ? input.url : (input instanceof URL ? input.toString() : \"\"));\n            var isNoCors = (init && init.mode === \"no-cors\") || (typeof Request !== \"undefined\" && input instanceof Request && input.mode === \"no-cors\");\n            if (rawUrl) {\n              var resolved = resolveVirtualTarget(rawUrl);\n              if (resolved) {\n                var wasSameOrRelative =\n                  rawUrl.indexOf(\"http://\") !== 0 &&\n                  rawUrl.indexOf(\"https://\") !== 0 ||\n                  rawUrl.indexOf(proxyOrigin) === 0;\n                if (!isNoCors || wasSameOrRelative) {\n                  var proxied = toProxiedUrl(rawUrl, false);\n                  var cookieStr = getCookieHeaderForUrl(resolved, true);\n                  var fetchPromise;\n                  if (typeof input === \"string\" || input instanceof URL) {\n                    if (cookieStr) {\n                      var nextInit = init ? Object.assign({}, init) : {};\n                      var hdrs = new Headers(nextInit.headers || undefined);\n                      if (!hdrs.has(\"X-Aboard-Cookie\")) hdrs.set(\"X-Aboard-Cookie\", cookieStr);\n                      nextInit.headers = hdrs;\n                      fetchPromise = nativeFetch(proxied, nextInit);\n                    } else {\n                      fetchPromise = nativeFetch(proxied, init);\n                    }\n                  } else if (typeof Request !== \"undefined\" && input instanceof Request) {\n                    var clonedReq = new Request(proxied, input);\n                    if (cookieStr) {\n                      var reqHdrs = new Headers((init && init.headers) || clonedReq.headers || undefined);\n                      if (!reqHdrs.has(\"X-Aboard-Cookie\")) reqHdrs.set(\"X-Aboard-Cookie\", cookieStr);\n                      var reqInit = init ? Object.assign({}, init, { headers: reqHdrs }) : { headers: reqHdrs };\n                      fetchPromise = nativeFetch(clonedReq, reqInit);\n                    } else {\n                      fetchPromise = nativeFetch(clonedReq, init);\n                    }\n                  }\n                  if (fetchPromise) {\n                    return fetchPromise.then(function(resp) {\n                      try {\n                        var scHdr = resp && resp.headers && resp.headers.get ? resp.headers.get(\"X-Aboard-Set-Cookie\") : null;\n                        if (scHdr) ingestCookieList(JSON.parse(scHdr));\n                      } catch(ce) {}\n                      return resp;\n                    });\n                  }\n                }\n              }\n            }\n          } catch(e) {}\n          return nativeFetch(input, init);\n        };\n      }\n\n      if (typeof XMLHttpRequest !== \"undefined\" && XMLHttpRequest.prototype && XMLHttpRequest.prototype.open) {\n        var nativeXhrOpen = XMLHttpRequest.prototype.open;\n        var nativeXhrSend = XMLHttpRequest.prototype.send;\n        XMLHttpRequest.prototype.open = function(method, url) {\n          try {\n            var rawXhrUrl = typeof url === \"string\" ? url : (url && typeof url.toString === \"function\" ? url.toString() : \"\");\n            if (rawXhrUrl) {\n              this.__aboardResolvedTarget = resolveVirtualTarget(rawXhrUrl);\n              arguments[1] = toProxiedUrl(rawXhrUrl, false);\n            }\n          } catch(e) {}\n          return nativeXhrOpen.apply(this, arguments);\n        };\n        if (nativeXhrSend) {\n          XMLHttpRequest.prototype.send = function() {\n            try {\n              var xhr = this;\n              if (xhr.__aboardResolvedTarget) {\n                var cookieStr = getCookieHeaderForUrl(xhr.__aboardResolvedTarget, true);\n                if (cookieStr) {\n                  try { xhr.setRequestHeader(\"X-Aboard-Cookie\", cookieStr); } catch(he) {}\n                }\n                xhr.addEventListener(\"readystatechange\", function() {\n                  if (xhr.readyState >= 2 && !xhr.__aboardCookiesRead) {\n                    xhr.__aboardCookiesRead = true;\n                    try {\n                      var scHdr = xhr.getResponseHeader(\"X-Aboard-Set-Cookie\");\n                      if (scHdr) ingestCookieList(JSON.parse(scHdr));\n                    } catch(ce) {}\n                  }\n                });\n              }\n            } catch(e) {}\n            return nativeXhrSend.apply(this, arguments);\n          };\n        }\n      }\n\n      function unwrapProxiedUrl(rawUrl) {\n        if (!rawUrl || typeof rawUrl !== \"string\") return rawUrl;\n        try {\n          var u = new URL(rawUrl, proxyOrigin);\n          if (u.origin === proxyOrigin) {\n            if (u.pathname === \"/api/proxy\" || u.pathname === \"/proxy\") {\n              var target = u.searchParams.get(\"url\");\n              if (target && /^https?:/i.test(target)) return target;\n            }\n            var mPrefix = u.pathname.indexOf(\"/api/m/\") === 0 ? \"/api/m/\" : (u.pathname.indexOf(\"/m/\") === 0 ? \"/m/\" : \"\");\n            if (mPrefix) {\n              var rest = u.pathname.slice(mPrefix.length);\n              var sl = rest.indexOf(\"/\");\n              if (sl > 0) {\n                var proto = rest.slice(0, sl).toLowerCase();\n                if (proto === \"http\" || proto === \"https\") {\n                  return proto + \"://\" + rest.slice(sl + 1) + u.search + u.hash;\n                }\n              }\n            }\n          }\n        } catch(e) {}\n        return rawUrl;\n      }\n\n      function patchUrlProp(Proto, propName, shouldRewriteFn, unwrapOnGet) {\n        if (!Proto) return;\n        var desc = Object.getOwnPropertyDescriptor(Proto, propName);\n        if (!desc || !desc.set || !desc.get || !desc.configurable) return;\n        Object.defineProperty(Proto, propName, {\n          configurable: true,\n          enumerable: desc.enumerable,\n          get: function() {\n            var raw = desc.get.call(this);\n            return unwrapOnGet ? unwrapProxiedUrl(raw) : raw;\n          },\n          set: function(val) {\n            try {\n              var nextVal = shouldRewriteFn(this, val);\n              return desc.set.call(this, nextVal);\n            } catch(e) {\n              return desc.set.call(this, val);\n            }\n          }\n        });\n      }\n\n      function rewriteRuntimeSrcset(rawSrcset) {\n        if (!rawSrcset || typeof rawSrcset !== \"string\") return rawSrcset;\n        var sentinel = \"\\\\u0000SRCSET_SPLIT\\\\u0000\";\n        return rawSrcset\n          .replace(/(\\\\s+\\\\d+(?:\\\\.\\\\d+)?[wx])\\\\s*,\\\\s*/gi, \"$1\" + sentinel)\n          .replace(/,\\\\s+/g, sentinel)\n          .split(sentinel)\n          .map(function(part) {\n            var trimmed = part.trim();\n            if (!trimmed) return \"\";\n            var sp = trimmed.search(/\\\\s/);\n            var u = sp === -1 ? trimmed : trimmed.slice(0, sp);\n            var d = sp === -1 ? \"\" : trimmed.slice(sp);\n            if (!u || /^(data:|blob:|javascript:|#)/i.test(u) || u.indexOf(\"/proxy?url=\") !== -1) return trimmed;\n            return toProxiedUrl(u, false) + d;\n          })\n          .filter(Boolean)\n          .join(\", \");\n      }\n\n      function isProxyLinkRel(relStr) {\n        var rel = String(relStr || \"\").toLowerCase();\n        return (\n          rel.indexOf(\"stylesheet\") !== -1 ||\n          rel.indexOf(\"preload\") !== -1 ||\n          rel.indexOf(\"prefetch\") !== -1 ||\n          rel.indexOf(\"icon\") !== -1 ||\n          rel.indexOf(\"manifest\") !== -1\n        );\n      }\n\n      patchUrlProp(typeof HTMLScriptElement !== \"undefined\" ? HTMLScriptElement.prototype : null, \"src\", function(el, val) {\n        if (!val) return val;\n        var isMod = String(el.type || \"\").toLowerCase() === \"module\";\n        return toProxiedUrl(val, isMod);\n      }, true);\n\n      patchUrlProp(typeof HTMLIFrameElement !== \"undefined\" ? HTMLIFrameElement.prototype : null, \"src\", function(el, val) {\n        if (!val) return val;\n        return toProxiedUrl(val, false);\n      }, true);\n\n      patchUrlProp(typeof HTMLImageElement !== \"undefined\" ? HTMLImageElement.prototype : null, \"src\", function(el, val) {\n        if (!val) return val;\n        return toProxiedUrl(val, false);\n      });\n\n      patchUrlProp(typeof HTMLImageElement !== \"undefined\" ? HTMLImageElement.prototype : null, \"srcset\", function(el, val) {\n        if (!val) return val;\n        return rewriteRuntimeSrcset(val);\n      });\n\n      patchUrlProp(typeof HTMLSourceElement !== \"undefined\" ? HTMLSourceElement.prototype : null, \"src\", function(el, val) {\n        if (!val) return val;\n        return toProxiedUrl(val, false);\n      });\n\n      patchUrlProp(typeof HTMLSourceElement !== \"undefined\" ? HTMLSourceElement.prototype : null, \"srcset\", function(el, val) {\n        if (!val) return val;\n        return rewriteRuntimeSrcset(val);\n      });\n\n      patchUrlProp(typeof HTMLLinkElement !== \"undefined\" ? HTMLLinkElement.prototype : null, \"href\", function(el, val) {\n        if (!val) return val;\n        var rel = String(el.rel || \"\").toLowerCase();\n        if (isProxyLinkRel(rel)) {\n          return toProxiedUrl(val, rel.indexOf(\"modulepreload\") !== -1);\n        }\n        return val;\n      });\n\n      patchUrlProp(typeof HTMLLinkElement !== \"undefined\" ? HTMLLinkElement.prototype : null, \"rel\", function(el, val) {\n        try {\n          var rel = String(val || \"\").toLowerCase();\n          var curHref = el.getAttribute(\"href\");\n          if (curHref && isProxyLinkRel(rel) && curHref.indexOf(\"/proxy?url=\") === -1 && curHref.indexOf(\"/api/m/\") === -1 && curHref.indexOf(\"/m/\") === -1) {\n            el.setAttribute(\"href\", toProxiedUrl(curHref, rel.indexOf(\"modulepreload\") !== -1));\n          }\n        } catch(e) {}\n        return val;\n      });\n\n      if (typeof Element !== \"undefined\" && Element.prototype && Element.prototype.setAttribute) {\n        var nativeSetAttr = Element.prototype.setAttribute;\n        Element.prototype.setAttribute = function(name, value) {\n          try {\n            var attrLower = String(name || \"\").toLowerCase();\n            var tag = this.tagName;\n            if (attrLower === \"integrity\" && (tag === \"SCRIPT\" || tag === \"LINK\")) {\n              return;\n            }\n            if (attrLower === \"src\" && value) {\n              if (tag === \"SCRIPT\") {\n                var isMod = String(this.getAttribute(\"type\") || this.type || \"\").toLowerCase() === \"module\";\n                value = toProxiedUrl(value, isMod);\n              } else if (tag === \"IFRAME\" || tag === \"IMG\" || tag === \"SOURCE\" || tag === \"VIDEO\" || tag === \"AUDIO\") {\n                value = toProxiedUrl(value, false);\n              }\n            } else if (attrLower === \"poster\" && value && tag === \"VIDEO\") {\n              value = toProxiedUrl(value, false);\n            } else if (attrLower === \"srcset\" && value && (tag === \"IMG\" || tag === \"SOURCE\")) {\n              value = rewriteRuntimeSrcset(value);\n            } else if (attrLower === \"imagesrcset\" && value && tag === \"LINK\") {\n              value = rewriteRuntimeSrcset(value);\n            } else if (attrLower === \"href\" && value && tag === \"LINK\") {\n              var rel = String(this.getAttribute(\"rel\") || this.rel || \"\").toLowerCase();\n              if (isProxyLinkRel(rel)) {\n                value = toProxiedUrl(value, rel.indexOf(\"modulepreload\") !== -1);\n              }\n            } else if (attrLower === \"rel\" && value && tag === \"LINK\") {\n              var curHrefAttr = this.getAttribute(\"href\");\n              if (curHrefAttr && isProxyLinkRel(value) && curHrefAttr.indexOf(\"/proxy?url=\") === -1 && curHrefAttr.indexOf(\"/api/m/\") === -1 && curHrefAttr.indexOf(\"/m/\") === -1) {\n                nativeSetAttr.call(this, \"href\", toProxiedUrl(curHrefAttr, String(value).toLowerCase().indexOf(\"modulepreload\") !== -1));\n              }\n            }\n          } catch(e) {}\n          return nativeSetAttr.call(this, name, value);\n        };\n      }\n\n      function extractCleanUrl(rawUrl) {\n        if (!rawUrl) return rawUrl;\n        try {\n          var parsed = new URL(rawUrl, window.__ABOARD_VIRTUAL_URL__ || document.baseURI || window.location.href);\n          if (parsed.origin === proxyOrigin && !isAlreadyProxiedPath(parsed.pathname)) {\n            parsed = new URL(parsed.pathname + parsed.search + parsed.hash, getVirtualUrlObj().origin);\n          }\n          if (parsed.pathname === \"/url\" || parsed.pathname.endsWith(\"/url\")) {\n            var target = parsed.searchParams.get(\"q\") || parsed.searchParams.get(\"url\");\n            if (target && /^https?:/i.test(target)) return target;\n          }\n          if (parsed.pathname === \"/l/\" || parsed.pathname === \"/l\") {\n            var uddg = parsed.searchParams.get(\"uddg\");\n            if (uddg && /^https?:/i.test(uddg)) return decodeURIComponent(uddg);\n          }\n          if (parsed.hostname.indexOf(\"bing.com\") !== -1 && parsed.pathname.indexOf(\"/ck/a\") !== -1) {\n            var u = parsed.searchParams.get(\"u\");\n            if (u && u.indexOf(\"a1\") === 0) {\n              var b64 = u.slice(2).replace(/-/g, \"+\").replace(/_/g, \"/\");\n              while (b64.length % 4) b64 += \"=\";\n              var bin = atob(b64);\n              var bytes = new Uint8Array(bin.length);\n              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);\n              var decoded = new TextDecoder().decode(bytes);\n              if (/^https?:/i.test(decoded)) return decoded;\n              if (decoded.indexOf(\"/\") === 0) return \"https://www.bing.com\" + decoded;\n            }\n          }\n          return parsed.toString();\n        } catch(e) {}\n        return rawUrl;\n      }\n\n      function navigateParent(cleanUrl) {\n        if (!cleanUrl) return;\n        try {\n          var currentVirtual = getVirtualUrlObj().toString();\n          if (isPortalFrame && cleanUrl !== currentVirtual) {\n            realTop.postMessage({ type: \"IFRAME_NAVIGATE\", url: cleanUrl }, \"*\");\n          } else {\n            window.location.replace(toProxiedUrl(cleanUrl, false));\n          }\n        } catch(e) {}\n      }\n\n      window.addEventListener(\"click\", function(e) {\n        var anchor = null;\n        if (e.composedPath) {\n          var path = e.composedPath();\n          for (var pi = 0; pi < path.length; pi++) {\n            var node = path[pi];\n            if (node && node.tagName === \"A\") { anchor = node; break; }\n          }\n        }\n        if (!anchor) {\n          var curr = e.target;\n          while (curr && curr !== document && curr !== document.body) {\n            if (curr.tagName === \"A\") { anchor = curr; break; }\n            curr = curr.parentElement;\n          }\n        }\n        if (anchor) {\n          if (anchor.hasAttribute(\"download\")) return;\n          anchor.target = \"_self\";\n          var rawHref = anchor.getAttribute(\"href\");\n          if (rawHref && rawHref.indexOf(\"javascript:\") !== 0 && rawHref.indexOf(\"#\") !== 0) {\n            var cleanHref = extractCleanUrl(rawHref);\n            if (cleanHref && /^https?:/i.test(cleanHref)) {\n              navigateParent(cleanHref);\n              e.preventDefault();\n              e.stopPropagation();\n              if (e.stopImmediatePropagation) e.stopImmediatePropagation();\n              return false;\n            }\n          }\n        }\n      }, true);\n\n      window.open = function(url) {\n        if (url) {\n          var clean = extractCleanUrl(url);\n          if (clean && /^https?:/i.test(clean)) navigateParent(clean);\n        }\n        return null;\n      };\n\n      function resolveFormTarget(form) {\n        var rawAction = form.getAttribute(\"action\");\n        var baseUri = window.__ABOARD_VIRTUAL_URL__ || document.baseURI || window.location.href;\n        var targetUrlObj;\n        if (rawAction && rawAction.trim() !== \"\") {\n          targetUrlObj = new URL(rawAction, baseUri);\n        } else {\n          var cur = new URL(baseUri);\n          targetUrlObj = new URL(cur.origin + cur.pathname);\n        }\n        if (targetUrlObj.origin === proxyOrigin && !isAlreadyProxiedPath(targetUrlObj.pathname)) {\n          targetUrlObj = new URL(targetUrlObj.pathname + targetUrlObj.search + targetUrlObj.hash, getVirtualUrlObj().origin);\n        }\n        return targetUrlObj;\n      }\n\n      if (typeof HTMLFormElement !== \"undefined\" && HTMLFormElement.prototype && HTMLFormElement.prototype.submit) {\n        var nativeFormSubmit = HTMLFormElement.prototype.submit;\n        HTMLFormElement.prototype.submit = function() {\n          try {\n            var form = this;\n            form.target = \"_self\";\n            var method = String(form.method || \"get\").toLowerCase();\n            var targetUrlObj = resolveFormTarget(form);\n            var isDdgForm = method === \"post\" && /duckduckgo\\\\.com\\\\/(html|lite)/i.test(targetUrlObj.toString());\n            if (method === \"get\" || isDdgForm) {\n              var formData = new FormData(form);\n              var seenKeys = {};\n              formData.forEach(function(_, key) {\n                if (key && !seenKeys[key]) { targetUrlObj.searchParams.delete(key); seenKeys[key] = true; }\n              });\n              formData.forEach(function(val, key) {\n                if (key && typeof val === \"string\") targetUrlObj.searchParams.append(key, val);\n              });\n              targetUrlObj.searchParams.delete(\"igu\");\n              navigateParent(extractCleanUrl(targetUrlObj.toString()));\n              return;\n            }\n            form.setAttribute(\"action\", toProxiedUrl(targetUrlObj.toString(), false));\n          } catch(err) {}\n          return nativeFormSubmit.apply(this, arguments);\n        };\n      }\n\n      window.addEventListener(\"submit\", function(e) {\n        if (e.defaultPrevented) return;\n        var form = e.target;\n        if (!form || form.tagName !== \"FORM\") return;\n        form.target = \"_self\";\n        var method = (form.method || \"get\").toLowerCase();\n        var targetUrlObj;\n        try {\n          targetUrlObj = resolveFormTarget(form);\n        } catch(err) {\n          return;\n        }\n\n        var isDdgForm = method === \"post\" && /duckduckgo\\\\.com\\\\/(html|lite)/i.test(targetUrlObj.toString());\n        if (method === \"get\" || isDdgForm) {\n          try {\n            var formData = new FormData(form);\n            var seenKeys = {};\n            formData.forEach(function(_, key) {\n              if (key && !seenKeys[key]) {\n                targetUrlObj.searchParams.delete(key);\n                seenKeys[key] = true;\n              }\n            });\n            formData.forEach(function(val, key) {\n              if (key && typeof val === \"string\") {\n                targetUrlObj.searchParams.append(key, val);\n              }\n            });\n            targetUrlObj.searchParams.delete(\"igu\");\n            var cleanFullUrl = extractCleanUrl(targetUrlObj.toString());\n            navigateParent(cleanFullUrl);\n            e.preventDefault();\n            e.stopPropagation();\n            if (e.stopImmediatePropagation) e.stopImmediatePropagation();\n            return false;\n          } catch(err) {}\n        } else {\n          try {\n            form.setAttribute(\"action\", toProxiedUrl(targetUrlObj.toString(), false));\n          } catch(err) {}\n        }\n      }, false);\n\n      try {\n        if (window.navigation && typeof window.navigation.addEventListener === \"function\") {\n          window.navigation.addEventListener(\"navigate\", function(e) {\n            try {\n              if (!e || !e.destination || !e.destination.url) return;\n              if (e.destination.sameDocument) return;\n              var destStr = String(e.destination.url);\n              if (!destStr || destStr === \"about:blank\" || destStr.indexOf(\"javascript:\") === 0) return;\n              var destObj = new URL(destStr, window.location.href);\n              if (destObj.origin === proxyOrigin && isAlreadyProxiedPath(destObj.pathname)) {\n                return;\n              }\n              if (e.navigationType === \"reload\") {\n                if (e.cancelable) {\n                  e.preventDefault();\n                  window.location.replace(toProxiedUrl(getVirtualUrlObj().toString(), false));\n                }\n                return;\n              }\n              if (destObj.origin === proxyOrigin) {\n                destObj = new URL(destObj.pathname + destObj.search + destObj.hash, getVirtualUrlObj().origin);\n              }\n              if (destObj.protocol === \"http:\" || destObj.protocol === \"https:\") {\n                if (e.cancelable) {\n                  e.preventDefault();\n                  navigateParent(extractCleanUrl(destObj.toString()));\n                }\n              }\n            } catch(err) {}\n          });\n        }\n      } catch(e) {}\n    })();\n  </script>`;\n}\n\nfunction rewriteProxyHtmlDocument(body, finalUrl, proxyPrefix, moduleProxyPrefix, runtimeScript) {\n  const rewriteTagAttrUrl = (attrs, attrName, forModule = false) => {\n    const regex = new RegExp(`(^|\\\\s)${attrName}=(?:\"([^\"]*)\"|'([^']*)'|([^\\\\s>]+))`, \"i\");\n    const match = attrs.match(regex);\n    if (!match) return attrs;\n    const rawVal = match[2] ?? match[3] ?? match[4] ?? \"\";\n    if (\n      !rawVal ||\n      /^(data:|blob:|javascript:|mailto:|tel:|about:|#)/i.test(rawVal) ||\n      rawVal.includes(\"/proxy?url=\") ||\n      rawVal.includes(\"/api/m/\") ||\n      rawVal.includes(\"/m/\")\n    ) {\n      return attrs;\n    }\n    try {\n      const parsed = new URL(decodeHtmlEntities(rawVal), finalUrl);\n      if (\n        parsed.hostname === \"challenges.cloudflare.com\" ||\n        parsed.hostname === \"hcaptcha.com\" ||\n        parsed.hostname.endsWith(\".hcaptcha.com\") ||\n        parsed.hostname === \"recaptcha.net\" ||\n        parsed.hostname === \"www.recaptcha.net\" ||\n        (parsed.hostname === \"www.google.com\" && parsed.pathname.startsWith(\"/recaptcha\"))\n      ) {\n        return attrs;\n      }\n      const abs = parsed.toString();\n      const proxied = forModule\n        ? toModuleProxyUrl(abs, moduleProxyPrefix) || `${proxyPrefix}${encodeURIComponent(abs)}`\n        : `${proxyPrefix}${encodeURIComponent(abs)}`;\n      return attrs.replace(regex, `$1${attrName}=\"${escapeHtml(proxied)}\"`);\n    } catch {\n      return attrs;\n    }\n  };\n\n  const rewriteNormalHtmlChunk = (chunk) => {\n    let out = chunk.replace(/<meta[^>]*http-equiv=[\"']?(Content-Security-Policy|X-Frame-Options)[\"']?[^>]*>/gi, \"\");\n    out = out.replace(/<base\\b[^>]*>/gi, \"\");\n\n    out = out.replace(/<link\\b([^>]*)>/gi, (full, attrs) => {\n      const relMatch = attrs.match(/(?:^|\\s)rel=(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))/i);\n      const relVal = (relMatch ? (relMatch[1] ?? relMatch[2] ?? relMatch[3] ?? \"\") : \"\").toLowerCase();\n      const isStylesheet = /\\bstylesheet\\b/.test(relVal);\n      const isModulePreload = /\\bmodulepreload\\b/.test(relVal);\n      const isPreloadOrPrefetch = /\\b(?:preload|prefetch)\\b/.test(relVal);\n      const isIconOrManifest = /\\b(?:icon|apple-touch-icon|mask-icon|manifest)\\b/.test(relVal);\n      if (!isStylesheet && !isModulePreload && !isPreloadOrPrefetch && !isIconOrManifest) {\n        return full;\n      }\n      let nextAttrs = rewriteTagAttrUrl(attrs, \"href\", isModulePreload);\n      const imgSsRegex = /(^|\\s)(imagesrcset)=(?:\"([^\"]*)\"|'([^']*)')/i;\n      const imgSsMatch = nextAttrs.match(imgSsRegex);\n      if (imgSsMatch) {\n        const rawSs = imgSsMatch[3] ?? imgSsMatch[4] ?? \"\";\n        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);\n        nextAttrs = nextAttrs.replace(imgSsRegex, `$1${imgSsMatch[2]}=\"${escapeHtml(rewrittenSs)}\"`);\n      }\n      nextAttrs = nextAttrs\n        .replace(/(?:^|\\s)integrity=(?:\"[^\"]*\"|'[^']*'|[^\\s>]+)/gi, \"\")\n        .replace(/(?:^|\\s)nonce=(?:\"[^\"]*\"|'[^']*'|[^\\s>]+)/gi, \"\");\n      return `<link${nextAttrs}>`;\n    });\n\n    out = out.replace(/<iframe\\b([^>]*)>/gi, (full, attrs) => {\n      const nextAttrs = rewriteTagAttrUrl(attrs, \"src\", false);\n      return `<iframe${nextAttrs}>`;\n    });\n\n    out = out.replace(/<img\\b([^>]*)>/gi, (full, attrs) => {\n      let nextAttrs = rewriteTagAttrUrl(attrs, \"src\", false);\n      const srcsetRegex = /(^|\\s)(srcset)=(?:\"([^\"]*)\"|'([^']*)')/i;\n      const ssMatch = nextAttrs.match(srcsetRegex);\n      if (ssMatch) {\n        const rawSs = ssMatch[3] ?? ssMatch[4] ?? \"\";\n        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);\n        nextAttrs = nextAttrs.replace(srcsetRegex, `$1${ssMatch[2]}=\"${escapeHtml(rewrittenSs)}\"`);\n      }\n      return `<img${nextAttrs}>`;\n    });\n\n    out = out.replace(/<source\\b([^>]*)>/gi, (full, attrs) => {\n      let nextAttrs = rewriteTagAttrUrl(attrs, \"src\", false);\n      const srcsetRegex = /(^|\\s)(srcset)=(?:\"([^\"]*)\"|'([^']*)')/i;\n      const ssMatch = nextAttrs.match(srcsetRegex);\n      if (ssMatch) {\n        const rawSs = ssMatch[3] ?? ssMatch[4] ?? \"\";\n        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);\n        nextAttrs = nextAttrs.replace(srcsetRegex, `$1${ssMatch[2]}=\"${escapeHtml(rewrittenSs)}\"`);\n      }\n      return `<source${nextAttrs}>`;\n    });\n\n    out = out.replace(/<video\\b([^>]*)>/gi, (full, attrs) => {\n      let nextAttrs = rewriteTagAttrUrl(attrs, \"poster\", false);\n      nextAttrs = rewriteTagAttrUrl(nextAttrs, \"src\", false);\n      return `<video${nextAttrs}>`;\n    });\n\n    return out;\n  };\n\n  const tokenRegex = /(<script\\b[^>]*>[\\s\\S]*?<\\/script>|<style\\b[^>]*>[\\s\\S]*?<\\/style>|<!--[\\s\\S]*?-->)/gi;\n  let result = \"\";\n  let lastIdx = 0;\n  let match;\n\n  while ((match = tokenRegex.exec(body)) !== null) {\n    if (match.index > lastIdx) {\n      result += rewriteNormalHtmlChunk(body.slice(lastIdx, match.index));\n    }\n    const token = match[0];\n    if (/^<script\\b/i.test(token)) {\n      const openEnd = token.indexOf(\">\");\n      if (openEnd !== -1) {\n        const openTag = token.slice(0, openEnd + 1);\n        const rest = token.slice(openEnd + 1);\n        const mOpen = openTag.match(/^<script\\b([\\s\\S]*)>$/i);\n        if (mOpen) {\n          let attrs = mOpen[1];\n          const typeMatch = attrs.match(/(?:^|\\s)type=(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))/i);\n          const typeVal = (typeMatch ? (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? \"\") : \"\").toLowerCase().trim();\n          const isModule = typeVal === \"module\";\n          const isJs = !typeVal || isModule || typeVal === \"text/javascript\" || typeVal === \"application/javascript\" || typeVal === \"application/ecmascript\";\n          if (isJs && /(?:^|\\s)src=/i.test(attrs)) {\n            attrs = rewriteTagAttrUrl(attrs, \"src\", isModule);\n          }\n          attrs = attrs\n            .replace(/(?:^|\\s)integrity=(?:\"[^\"]*\"|'[^']*'|[^\\s>]+)/gi, \"\")\n            .replace(/(?:^|\\s)nonce=(?:\"[^\"]*\"|'[^']*'|[^\\s>]+)/gi, \"\");\n          let finalRest = rest;\n          if (isJs) {\n            const closeIdx = rest.toLowerCase().lastIndexOf(\"</script>\");\n            if (closeIdx > 0) {\n              const jsBody = rest.slice(0, closeIdx);\n              const closeTag = rest.slice(closeIdx);\n              const withModules = isModule\n                ? rewriteEsModuleSpecifiers(jsBody, finalUrl, moduleProxyPrefix, true)\n                : jsBody;\n              finalRest = `${rewriteWindowTopRefs(withModules)}${closeTag}`;\n            }\n          }\n          result += `<script${attrs}>${finalRest}`;\n        } else {\n          result += token;\n        }\n      } else {\n        result += token;\n      }\n    } else if (/^<style\\b/i.test(token)) {\n      const openEnd = token.indexOf(\">\");\n      const closeStart = token.toLowerCase().lastIndexOf(\"</style>\");\n      if (openEnd !== -1 && closeStart > openEnd) {\n        const openTag = token.slice(0, openEnd + 1);\n        const cssBody = token.slice(openEnd + 1, closeStart);\n        const closeTag = token.slice(closeStart);\n        result += `${openTag}${rewriteCssUrls(cssBody, finalUrl, proxyPrefix)}${closeTag}`;\n      } else {\n        result += token;\n      }\n    } else {\n      result += token;\n    }\n    lastIdx = match.index + token.length;\n  }\n\n  if (lastIdx < body.length) {\n    result += rewriteNormalHtmlChunk(body.slice(lastIdx));\n  }\n\n  const baseTag = `<base href=\"${escapeHtml(finalUrl)}\" target=\"_self\">`;\n  const injection = `\\n${baseTag}\\n${runtimeScript}\\n`;\n\n  if (/<head(?=[\\s>])[^>]*>/i.test(result)) {\n    result = result.replace(/<head(?=[\\s>])[^>]*>/i, `$&${injection}`);\n  } else if (/<html(?=[\\s>])[^>]*>/i.test(result)) {\n    result = result.replace(/<html(?=[\\s>])[^>]*>/i, `$&<head>${injection}</head>`);\n  } else {\n    result = injection + result;\n  }\n\n  return result;\n}\n\nexport default {\n  async fetch(request, env) {\n    if (request.method === \"OPTIONS\") {\n      const reqHdrs = request.headers.get(\"access-control-request-headers\") || CORS_HEADERS[\"Access-Control-Allow-Headers\"];\n      return new Response(null, {\n        status: 204,\n        headers: {\n          ...CORS_HEADERS,\n          \"Access-Control-Allow-Headers\": reqHdrs,\n          \"Access-Control-Max-Age\": \"86400\",\n        },\n      });\n    }\n\n    const url = new URL(request.url);\n\n    // Google AI Mode (Gemini API + Google Search Grounding)\n    if (request.method === \"POST\" && (url.pathname === \"/ai-mode\" || url.pathname === \"/api/ai-mode\")) {\n      try {\n        const apiKey = env?.GEMINI_API_KEY;\n        if (!apiKey) {\n          return new Response(\n            JSON.stringify({\n              error: \"Cloudflare Workers の環境変数 (GEMINI_API_KEY) が未設定のため、AI モードを利用できません。\",\n            }),\n            {\n              status: 503,\n              headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n            }\n          );\n        }\n\n        const body = await request.json();\n        const hl = body?.hl === \"en\" ? \"en\" : \"ja\";\n        const rawMessages = Array.isArray(body?.messages) ? body.messages : [];\n        const contents = rawMessages\n          .filter((m) => m && typeof m.text === \"string\" && m.text.trim())\n          .map((m) => ({\n            role: m.role === \"model\" ? \"model\" : \"user\",\n            parts: [{ text: m.text.trim() }],\n          }));\n\n        if (contents.length === 0) {\n          return new Response(JSON.stringify({ error: \"Query is required\" }), {\n            status: 400,\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          });\n        }\n\n        const systemText =\n          hl === \"en\"\n            ? \"You are Google AI Mode. Give a fast, concise, well-structured answer in Markdown (brief summary and bullet points) grounded in up-to-date web search results.\"\n            : \"あなたは Google の AI モードです。最新のWeb検索結果をもとに、要点まとめと箇条書きを使った簡潔で分かりやすい日本語の Markdown 形式で素早く回答してください。\";\n\n        const geminiResp = await fetch(\n          \"https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:streamGenerateContent?alt=sse\",\n          {\n            method: \"POST\",\n            headers: {\n              \"Content-Type\": \"application/json\",\n              \"x-goog-api-key\": apiKey,\n              \"User-Agent\": \"aistudio-build\",\n            },\n            body: JSON.stringify({\n              system_instruction: { parts: [{ text: systemText }] },\n              contents,\n              tools: [{ google_search: {} }],\n              generationConfig: {\n                thinkingConfig: { thinkingLevel: \"LOW\" },\n              },\n            }),\n          }\n        );\n\n        if (!geminiResp.ok) {\n          let errMsg = \"AI モードの応答生成に失敗しました。\";\n          try {\n            const errJson = await geminiResp.json();\n            if (errJson?.error?.message) errMsg = errJson.error.message;\n          } catch {}\n          return new Response(JSON.stringify({ error: errMsg }), {\n            status: geminiResp.status,\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          });\n        }\n\n        const encoder = new TextEncoder();\n        const decoder = new TextDecoder(\"utf-8\");\n        const upstreamBody = geminiResp.body;\n\n        const sseStream = new ReadableStream({\n          async start(controller) {\n            const sources = [];\n            const seen = new Set();\n            let buffer = \"\";\n\n            const emit = (obj) => {\n              controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\\n\\n`));\n            };\n\n            const processBlock = (lineText) => {\n              const line = lineText.trim();\n              if (!line.startsWith(\"data:\")) return;\n              const payload = line.slice(5).trim();\n              if (!payload || payload === \"[DONE]\") return;\n              try {\n                const parsed = JSON.parse(payload);\n                const candidate = parsed?.candidates?.[0];\n                const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];\n                let textDelta = \"\";\n                for (const p of parts) {\n                  if (typeof p?.text === \"string\" && !p?.thought) {\n                    textDelta += p.text;\n                  }\n                }\n                if (textDelta) {\n                  emit({ type: \"chunk\", text: textDelta });\n                }\n                const rawChunks = candidate?.groundingMetadata?.groundingChunks || [];\n                for (const gc of rawChunks) {\n                  const uri = gc?.web?.uri;\n                  if (uri && /^https?:\\/\\//i.test(uri) && !seen.has(uri)) {\n                    seen.add(uri);\n                    sources.push({\n                      title: gc?.web?.title || getDomainName(uri),\n                      url: uri,\n                    });\n                  }\n                }\n              } catch {}\n            };\n\n            try {\n              if (upstreamBody) {\n                const reader = upstreamBody.getReader();\n                while (true) {\n                  const { value, done } = await reader.read();\n                  if (done) break;\n                  buffer += decoder.decode(value, { stream: true });\n                  const lines = buffer.split(/\\r?\\n/);\n                  buffer = lines.pop() || \"\";\n                  for (const line of lines) processBlock(line);\n                }\n                if (buffer.trim()) processBlock(buffer);\n              }\n              emit({ type: \"sources\", sources: sources.slice(0, 12) });\n              emit({ type: \"done\" });\n            } catch (streamErr) {\n              emit({ type: \"error\", error: streamErr?.message || \"ストリーム処理に失敗しました。\" });\n            } finally {\n              controller.close();\n            }\n          },\n        });\n\n        return new Response(sseStream, {\n          status: 200,\n          headers: {\n            \"Content-Type\": \"text/event-stream; charset=utf-8\",\n            \"Cache-Control\": \"no-cache, no-transform\",\n            ...CORS_HEADERS,\n          },\n        });\n      } catch (err) {\n        return new Response(\n          JSON.stringify({\n            error: err?.message || \"AI モードの応答生成に失敗しました。\",\n          }),\n          {\n            status: 500,\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          }\n        );\n      }\n    }\n\n    // Google Autocomplete\n    if (url.pathname === \"/google-suggest\" || url.pathname === \"/api/google-suggest\") {\n      const q = (url.searchParams.get(\"q\") || \"\").trim();\n      const hl = (url.searchParams.get(\"hl\") || \"ja\").trim();\n      if (!q) {\n        return new Response(\"[]\", {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n      try {\n        const resp = await fetch(\n          `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(hl)}&q=${encodeURIComponent(q)}`,\n          { headers: { \"User-Agent\": MODERN_CHROME_UA } }\n        );\n        const data = await resp.json();\n        const suggestions = Array.isArray(data?.[1]) ? data[1].slice(0, 8) : [];\n        return new Response(JSON.stringify(suggestions), {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      } catch {\n        return new Response(\"[]\", {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n    }\n\n    // Google Image & Video Show More\n    if (url.pathname === \"/google-more\" || url.pathname === \"/api/google-more\") {\n      const q = (url.searchParams.get(\"q\") || \"\").trim();\n      const mode = (url.searchParams.get(\"mode\") || \"isch\").trim();\n      const hl = (url.searchParams.get(\"hl\") || \"ja\").trim();\n      const offset = Math.max(0, parseInt(url.searchParams.get(\"offset\") || \"0\", 10) || 0);\n      const continuation = (url.searchParams.get(\"continuation\") || \"\").trim();\n      if (!q) {\n        return new Response(JSON.stringify({ items: [], hasMore: false }), {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n      if (mode === \"isch\") {\n        let items = await fetchImageBatch(q, offset, hl);\n        if (items.length === 0) {\n          items = await fetchBingImages(q, offset, hl);\n        }\n        return new Response(\n          JSON.stringify({\n            items,\n            nextOffset: offset + 40,\n            hasMore: items.length > 0,\n          }),\n          {\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          }\n        );\n      }\n      if (mode === \"vid\") {\n        if (!continuation) {\n          return new Response(JSON.stringify({ items: [], continuation: null, hasMore: false }), {\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          });\n        }\n        const vidData = await searchYoutubeVideos(q, hl, continuation);\n        return new Response(\n          JSON.stringify({\n            items: vidData.videos,\n            continuation: vidData.continuation,\n            hasMore: Boolean(vidData.continuation && vidData.videos.length > 0),\n          }),\n          {\n            headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n          }\n        );\n      }\n      return new Response(JSON.stringify({ items: [], hasMore: false }), {\n        headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n      });\n    }\n\n    // YouTube Search API (for GitHub Pages / remote clients)\n    if (url.pathname === \"/api/youtube/search\" || url.pathname === \"/youtube/search\") {\n      const q = (url.searchParams.get(\"q\") || \"\").trim();\n      const category = (url.searchParams.get(\"category\") || \"all\").trim();\n      const hl = (url.searchParams.get(\"hl\") || \"ja\").trim();\n      const continuation = (url.searchParams.get(\"continuation\") || \"\").trim();\n      const categoryQueries = {\n        all: \"人気 動画 日本\",\n        music: \"音楽 MV\",\n        gaming: \"ゲーム実況 人気\",\n        news: \"最新 ニュース 日本\",\n        tech: \"テクノロジー ガジェット レビュー\",\n        relax: \"作業用BGM lofi\",\n      };\n      const effectiveQuery = q || categoryQueries[category] || categoryQueries.all;\n      const data = await searchYoutubeVideos(effectiveQuery, hl, continuation);\n      return new Response(\n        JSON.stringify({\n          query: q,\n          category,\n          videos: data.videos,\n          continuation: data.continuation,\n        }),\n        {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        }\n      );\n    }\n\n    // YouTube Video Metadata & Related Videos API\n    if (url.pathname === \"/api/youtube/video\" || url.pathname === \"/youtube/video\") {\n      const id = (url.searchParams.get(\"id\") || \"\").trim();\n      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {\n        return new Response(JSON.stringify({ error: \"Invalid video ID\" }), {\n          status: 400,\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n      try {\n        const info = await fetchYoutubeVideoInfo(id);\n        return new Response(JSON.stringify(info), {\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      } catch {\n        return new Response(JSON.stringify({ error: \"Failed to load video info\" }), {\n          status: 500,\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n    }\n\n    // YouTube Ad-Free Streams API\n    if (url.pathname === \"/api/youtube/streams\" || url.pathname === \"/youtube/streams\") {\n      const id = (url.searchParams.get(\"id\") || \"\").trim();\n      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {\n        return new Response(JSON.stringify({ ok: false, error: \"Invalid video ID\" }), {\n          status: 400,\n          headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n      const result = await fetchYoutubeStreams(id);\n      return new Response(JSON.stringify(result), {\n        headers: { \"Content-Type\": \"application/json; charset=utf-8\", ...CORS_HEADERS },\n      });\n    }\n\n    // YouTube Ad-Free Stream Proxy (Range streaming)\n    if (url.pathname === \"/api/youtube/stream\" || url.pathname === \"/youtube/stream\") {\n      const rawUrl = (url.searchParams.get(\"u\") || \"\").trim();\n      if (!rawUrl) {\n        return new Response(\"Missing stream URL\", { status: 400, headers: CORS_HEADERS });\n      }\n      let parsed;\n      try {\n        parsed = new URL(rawUrl);\n      } catch {\n        return new Response(\"Invalid stream URL\", { status: 400, headers: CORS_HEADERS });\n      }\n      const host = parsed.hostname.toLowerCase();\n      const isAllowed =\n        parsed.protocol === \"https:\" &&\n        (/(^|\\.)googlevideo\\.com$/i.test(host) || /(^|\\.)youtube\\.com$/i.test(host));\n      if (!isAllowed) {\n        return new Response(\"Forbidden stream host\", { status: 403, headers: CORS_HEADERS });\n      }\n\n      try {\n        const reqHeaders = {\n          \"User-Agent\": ANDROID_VR_UA,\n        };\n        const range = request.headers.get(\"Range\");\n        if (range) reqHeaders[\"Range\"] = range;\n\n        const upstream = await fetch(parsed.toString(), {\n          method: request.method === \"HEAD\" ? \"HEAD\" : \"GET\",\n          headers: reqHeaders,\n        });\n\n        const outHeaders = new Headers(CORS_HEADERS);\n        const ct = upstream.headers.get(\"content-type\");\n        if (ct) outHeaders.set(\"Content-Type\", ct);\n        const cl = upstream.headers.get(\"content-length\");\n        if (cl) outHeaders.set(\"Content-Length\", cl);\n        const cr = upstream.headers.get(\"content-range\");\n        if (cr) outHeaders.set(\"Content-Range\", cr);\n        outHeaders.set(\"Accept-Ranges\", upstream.headers.get(\"accept-ranges\") || \"bytes\");\n        outHeaders.set(\"Cache-Control\", \"public, max-age=1800\");\n\n        return new Response(request.method === \"HEAD\" ? null : upstream.body, {\n          status: upstream.status,\n          headers: outHeaders,\n        });\n      } catch {\n        return new Response(\"Stream proxy error\", { status: 502, headers: CORS_HEADERS });\n      }\n    }\n\n    // Path-preserving ES module & asset reverse proxy (/m/:proto/:host/* or /api/m/:proto/:host/*)\n    if (url.pathname.startsWith(\"/m/\") || url.pathname.startsWith(\"/api/m/\")) {\n      if (request.method !== \"GET\" && request.method !== \"HEAD\") {\n        return new Response(\"Method Not Allowed\", { status: 405, headers: CORS_HEADERS });\n      }\n      const subPath = url.pathname.startsWith(\"/api/m/\") ? url.pathname.slice(6) : url.pathname.slice(2);\n      const m = subPath.match(/^\\/(https?)\\/([^/?#]+)([\\s\\S]*)$/i);\n      if (!m) {\n        return new Response(\"Invalid module proxy path\", { status: 400, headers: CORS_HEADERS });\n      }\n      const proto = m[1].toLowerCase();\n      const host = m[2];\n      const rest = (m[3] || \"/\") + url.search;\n      if (!/^[a-z0-9.-]+(?::\\d+)?$/i.test(host) || isForbiddenProxyHost(host.split(\":\")[0])) {\n        return new Response(\"Forbidden proxy host\", { status: 403, headers: CORS_HEADERS });\n      }\n      const targetUrl = `${proto}://${host}${rest.startsWith(\"/\") ? rest : \"/\" + rest}`;\n      try {\n        const reqHeaders = {\n          \"User-Agent\": MODERN_CHROME_UA,\n          Accept: request.headers.get(\"Accept\") || \"*/*\",\n          \"Accept-Language\": \"ja,en-US;q=0.7,en;q=0.3\",\n          Referer: `${proto}://${host}/`,\n        };\n        const range = request.headers.get(\"Range\");\n        if (range) reqHeaders[\"Range\"] = range;\n\n        const upstream = await fetch(targetUrl, {\n          method: request.method,\n          headers: reqHeaders,\n        });\n\n        const outHeaders = new Headers();\n        for (const [key, value] of upstream.headers.entries()) {\n          const lowerKey = key.toLowerCase();\n          if (\n            lowerKey === \"x-frame-options\" ||\n            lowerKey === \"content-security-policy\" ||\n            lowerKey === \"content-security-policy-report-only\" ||\n            lowerKey === \"clear-site-data\" ||\n            lowerKey === \"cross-origin-embedder-policy\" ||\n            lowerKey === \"cross-origin-opener-policy\" ||\n            lowerKey === \"cross-origin-resource-policy\" ||\n            lowerKey === \"access-control-allow-origin\" ||\n            lowerKey === \"x-webkit-csp\" ||\n            lowerKey === \"frame-ancestors\" ||\n            lowerKey === \"content-encoding\" ||\n            lowerKey === \"content-length\"\n          ) {\n            continue;\n          }\n          outHeaders.set(key, value);\n        }\n        Object.entries(CORS_HEADERS).forEach(([k, v]) => outHeaders.set(k, v));\n        outHeaders.set(\"Cross-Origin-Resource-Policy\", \"cross-origin\");\n\n        if (request.method === \"HEAD\") {\n          return new Response(null, { status: upstream.status, headers: outHeaders });\n        }\n        const ct = upstream.headers.get(\"content-type\") || \"\";\n        if (ct.includes(\"text/css\")) {\n          const css = await upstream.text();\n          return new Response(rewriteCssUrls(css, upstream.url || targetUrl, `${url.origin}/proxy?url=`), {\n            status: upstream.status,\n            headers: outHeaders,\n          });\n        }\n        if (ct.includes(\"javascript\") || ct.includes(\"ecmascript\")) {\n          const js = await upstream.text();\n          return new Response(\n            rewriteWindowTopRefs(rewriteEsModuleSpecifiers(js, upstream.url || targetUrl, `${url.origin}/m/`, false)),\n            {\n              status: upstream.status,\n              headers: outHeaders,\n            }\n          );\n        }\n        return new Response(upstream.body, {\n          status: upstream.status,\n          headers: outHeaders,\n        });\n      } catch (err) {\n        return new Response(\"Module proxy error: \" + (err && err.message ? err.message : String(err)), {\n          status: 502,\n          headers: CORS_HEADERS,\n        });\n      }\n    }\n\n    // Main reverse proxy endpoint\n    if (url.pathname === \"/proxy\" || url.pathname === \"/api/proxy\" || url.pathname === \"/\") {\n      const targetUrl = url.searchParams.get(\"url\");\n      if (!targetUrl) {\n        return new Response(\"Missing 'url' parameter. Example: /proxy?url=https://example.com\", {\n          status: 400,\n          headers: { \"Content-Type\": \"text/plain; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n\n      if (targetUrl.includes(\"about:blank\") || targetUrl.trim().startsWith(\"about:\") || targetUrl.trim().startsWith(\"chrome://\")) {\n        return new Response(\"<!DOCTYPE html><html><head><title>New Tab</title></head><body></body></html>\", {\n          status: 200,\n          headers: { \"Content-Type\": \"text/html; charset=utf-8\", ...CORS_HEADERS },\n        });\n      }\n\n      try {\n        let formattedUrl = targetUrl.trim();\n        if (!/^https?:\\/\\//i.test(formattedUrl)) {\n          formattedUrl = \"https://\" + formattedUrl;\n        }\n\n        const parsedTarget = new URL(formattedUrl);\n        if (isForbiddenProxyHost(parsedTarget.hostname)) {\n          return new Response(\"Forbidden proxy host\", { status: 403, headers: CORS_HEADERS });\n        }\n\n        const isGoogleMainHost = /^(www\\.)?google\\.[a-z.]+$/i.test(parsedTarget.hostname);\n\n        // YouTube watch/short links -> privacy-enhanced embed\n        if (request.method === \"GET\" && (/youtube\\.com\\/watch/i.test(formattedUrl) || /youtu\\.be\\//i.test(formattedUrl))) {\n          const ytMatch = formattedUrl.match(/(?:youtube\\.com\\/(?:[^/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/)([^\"&?/\\s]{11})/i);\n          if (ytMatch && ytMatch[1]) {\n            return Response.redirect(\"https://www.youtube-nocookie.com/embed/\" + ytMatch[1] + \"?autoplay=1&rel=0&iv_load_policy=3&enablejsapi=1\", 302);\n          }\n        }\n\n        // Google Search -> server.ts equivalent modern search renderer (avoids 429 reCAPTCHA)\n        if (request.method === \"GET\" && isGoogleMainHost && parsedTarget.pathname === \"/search\" && (parsedTarget.searchParams.get(\"q\") || \"\").trim()) {\n          const modernHtml = await renderModernGoogleSearchHtml(parsedTarget, url.origin);\n          const finalHtml = modernHtml.replace(\"</body>\", `${buildIframeBridge(parsedTarget.origin, \"null\")}</body>`);\n          return new Response(finalHtml, {\n            status: 200,\n            headers: { \"Content-Type\": \"text/html; charset=utf-8\", ...CORS_HEADERS },\n          });\n        }\n\n        // Google Home -> clean Google Search home page (avoids reCAPTCHA/429 on shared Cloudflare IPs)\n        if (\n          request.method === \"GET\" &&\n          isGoogleMainHost &&\n          (parsedTarget.pathname === \"/\" ||\n            parsedTarget.pathname === \"/webhp\" ||\n            parsedTarget.pathname === \"/imghp\" ||\n            parsedTarget.pathname === \"/search\")\n        ) {\n          const homeHtml = renderGoogleHomeHtml(parsedTarget, url.origin);\n          const finalHtml = homeHtml.replace(\"</body>\", `${buildIframeBridge(parsedTarget.origin, \"null\")}</body>`);\n          return new Response(finalHtml, {\n            status: 200,\n            headers: { \"Content-Type\": \"text/html; charset=utf-8\", ...CORS_HEADERS },\n          });\n        }\n\n        const hasBody = ![\"GET\", \"HEAD\", \"OPTIONS\"].includes(request.method.toUpperCase());\n        const skipReqHeaders = new Set([\n          \"host\",\n          \"origin\",\n          \"referer\",\n          \"connection\",\n          \"keep-alive\",\n          \"transfer-encoding\",\n          \"content-length\",\n          \"accept-encoding\",\n          \"cookie\",\n          \"user-agent\",\n          \"accept-language\",\n          \"cdn-loop\",\n          \"true-client-ip\",\n        ]);\n        const upstreamHeaders = {};\n        for (const [key, value] of request.headers.entries()) {\n          const lower = key.toLowerCase();\n          if (\n            skipReqHeaders.has(lower) ||\n            lower === \"x-aboard-cookie\" ||\n            lower.startsWith(\"sec-fetch-\") ||\n            lower.startsWith(\"sec-ch-ua\") ||\n            lower.startsWith(\"x-forwarded-\") ||\n            lower.startsWith(\"cf-\") ||\n            lower === \"x-real-ip\"\n          ) {\n            continue;\n          }\n          upstreamHeaders[key] = value;\n        }\n        const aboardCookie = request.headers.get(\"x-aboard-cookie\");\n        if (aboardCookie) {\n          upstreamHeaders[\"Cookie\"] = aboardCookie;\n        }\n        upstreamHeaders[\"User-Agent\"] = MODERN_CHROME_UA;\n        if (!upstreamHeaders[\"accept\"] && !upstreamHeaders[\"Accept\"]) {\n          upstreamHeaders[\"Accept\"] = \"text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8\";\n        }\n        upstreamHeaders[\"Accept-Language\"] = \"ja,en-US;q=0.7,en;q=0.3\";\n        upstreamHeaders[\"Referer\"] = `${parsedTarget.origin}/`;\n        if (hasBody) {\n          upstreamHeaders[\"Origin\"] = parsedTarget.origin;\n        }\n\n        const response = await fetch(formattedUrl, {\n          method: request.method,\n          headers: upstreamHeaders,\n          body: hasBody ? request.body : undefined,\n        });\n\n        const finalUrl = response.url || formattedUrl;\n        const contentType = response.headers.get(\"content-type\") || \"\";\n        const parsedUpstreamCookies = extractSetCookieEntries(response.headers, finalUrl);\n\n        const newHeaders = new Headers();\n        for (const [key, value] of response.headers.entries()) {\n          const lowerKey = key.toLowerCase();\n          if (\n            lowerKey === \"x-frame-options\" ||\n            lowerKey === \"content-security-policy\" ||\n            lowerKey === \"content-security-policy-report-only\" ||\n            lowerKey === \"clear-site-data\" ||\n            lowerKey === \"cross-origin-embedder-policy\" ||\n            lowerKey === \"cross-origin-opener-policy\" ||\n            lowerKey === \"cross-origin-resource-policy\" ||\n            lowerKey === \"access-control-allow-origin\" ||\n            lowerKey === \"set-cookie\" ||\n            lowerKey === \"x-webkit-csp\" ||\n            lowerKey === \"frame-ancestors\" ||\n            lowerKey === \"content-encoding\" ||\n            lowerKey === \"content-length\"\n          ) {\n            continue;\n          }\n          newHeaders.set(key, value);\n        }\n\n        Object.entries(CORS_HEADERS).forEach(([k, v]) => newHeaders.set(k, v));\n        newHeaders.set(\"Cross-Origin-Resource-Policy\", \"cross-origin\");\n        if (parsedUpstreamCookies.length > 0) {\n          newHeaders.set(\"X-Aboard-Set-Cookie\", JSON.stringify(parsedUpstreamCookies));\n        }\n\n        if (request.method === \"HEAD\") {\n          return new Response(null, {\n            status: response.status,\n            headers: newHeaders,\n          });\n        }\n\n        const proxyPrefix = `${url.origin}/proxy?url=`;\n        const moduleProxyPrefix = `${url.origin}/m/`;\n\n        if (contentType.includes(\"text/html\")) {\n          const rawHtml = await response.text();\n          const syncUrlJson = finalUrl !== formattedUrl && !isGoogleMainHost ? JSON.stringify(finalUrl) : \"null\";\n          const runtimeScript = buildSpaProxyRuntimeScript(\n            finalUrl,\n            proxyPrefix,\n            moduleProxyPrefix,\n            syncUrlJson,\n            JSON.stringify(parsedUpstreamCookies)\n          );\n          const rewrittenHtml = rewriteProxyHtmlDocument(rawHtml, finalUrl, proxyPrefix, moduleProxyPrefix, runtimeScript);\n\n          return new Response(rewrittenHtml, {\n            status: response.status,\n            headers: newHeaders,\n          });\n        }\n\n        if (contentType.includes(\"text/css\")) {\n          const css = await response.text();\n          return new Response(rewriteCssUrls(css, finalUrl, proxyPrefix), {\n            status: response.status,\n            headers: newHeaders,\n          });\n        }\n\n        if (\n          (contentType.includes(\"javascript\") || contentType.includes(\"ecmascript\")) &&\n          !/\\.(?:br|gz|wasm|data)(?:$|\\?)/i.test(finalUrl)\n        ) {\n          const js = await response.text();\n          return new Response(rewriteWindowTopRefs(js), {\n            status: response.status,\n            headers: newHeaders,\n          });\n        }\n\n        return new Response(response.body, {\n          status: response.status,\n          headers: newHeaders,\n        });\n      } catch (err) {\n        const msg = err && err.message ? err.message : String(err);\n        const isTimeout = /timeout|abort/i.test(msg);\n        return new Response(\"Proxy error: \" + msg, {\n          status: isTimeout ? 504 : 502,\n          headers: CORS_HEADERS,\n        });\n      }\n    }\n\n    if (request.method === \"GET\") {\n      try {\n        const ref = request.headers.get(\"referer\");\n        if (ref) {\n          const refUrl = new URL(ref);\n          const refTarget = refUrl.searchParams.get(\"url\");\n          if (refTarget && /^https?:\\/\\//i.test(refTarget)) {\n            const intended = new URL(url.pathname + url.search, new URL(refTarget).origin).toString();\n            return Response.redirect(`${url.origin}/proxy?url=${encodeURIComponent(intended)}`, 302);\n          }\n        }\n      } catch {}\n      if (request.headers.get(\"sec-fetch-dest\") === \"iframe\") {\n        return new Response(\n          `<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Loading...</title></head><body style=\"background:#0c0c0d;color:#bfbfc9;font-family:sans-serif;\"><script>(function(){try{if(window.parent&&window.parent!==window){window.parent.postMessage({type:\"ABOARD_RESOLVE_RELATIVE\",path:location.pathname+location.search+location.hash},\"*\");}}catch(e){}})();</script></body></html>`,\n          { status: 200, headers: { \"Content-Type\": \"text/html; charset=utf-8\", ...CORS_HEADERS } }\n        );\n      }\n    }\n\n    return new Response(\"Not Found\", { status: 404, headers: CORS_HEADERS });\n  },\n};\n",
  wranglerToml: "# Cloudflare Workers 設定ファイル (wrangler.toml)\n\nname = \"youtube-api-proxy\"\nmain = \"src/index.js\"\ncompatibility_date = \"2026-07-17\"\n\n[vars]\n# YouTube APIキー（開発用または平文の場合。通常はシークレットとして設定します）\n# シークレットにする場合は「wrangler secret put YOUTUBE_API_KEY」を実行してください。\n# YOUTUBE_API_KEY = \"Your-YouTube-API-Key\"\n\n[[kv_namespaces]]\n# バインディング名をフロントコードと同じ「YOUTUBE_CACHE」に設定します。\nbinding = \"YOUTUBE_CACHE\"\n# Workers KV 画面で作成した KV Namespace の ID をここに設定します。\nid = \"YOUR_KV_NAMESPACE_ID_HERE\"\n"
};
