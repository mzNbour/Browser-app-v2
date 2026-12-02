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
      return "https://www.youtube.com/embed/" + cleanUrl + "?enablejsapi=1";
    }

    const match = cleanUrl.match(/(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/)([^"&?\\/\\s]{11})/i);
    if (match && match[1]) {
      return "https://www.youtube.com/embed/" + match[1] + "?enablejsapi=1";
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

  workerJs: `/**
 * Cloudflare Workers (src/index.js) - Iframe Restriction Bypass Web Proxy
 */

export default {
  async fetch(request, env, ctx) {
    // 1. CORSプリフライトリクエストの処理
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
          "Access-Control-Allow-Headers": "*",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    const url = new URL(request.url);
    
    if (url.pathname === "/proxy" || url.pathname === "/") {
      const targetUrl = url.searchParams.get("url");
      if (!targetUrl) {
        return new Response("Missing 'url' parameter. Usage: /proxy?url=https://example.com", {
          status: 400,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
          }
        });
      }

      try {
        let formattedUrl = targetUrl.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
          formattedUrl = "https://" + formattedUrl;
        }

        // 保険: もしWorkers側で通常のYouTube watchページなどへのリクエストを検知した場合、
        // 接続拒否や再生エラーになるのを防ぐため、自動で埋め込みURLに302リダイレクトさせて再生可能にする
        if (/youtube\\.com\\/watch/i.test(formattedUrl) || /youtu\\.be\\//i.test(formattedUrl)) {
          const ytMatch = formattedUrl.match(/(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/)([^"&?\\/\\s]{11})/i);
          if (ytMatch && ytMatch[1]) {
            return Response.redirect("https://www.youtube.com/embed/" + ytMatch[1] + "?autoplay=1&enablejsapi=1", 302);
          }
        }

        // ターゲットへフェッチ
        const response = await fetch(formattedUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "ja,en-US;q=0.7,en;q=0.3"
          }
        });

        const contentType = response.headers.get("content-type") || "";
        
        // ヘッダーをコピーしつつ制限解除
        const newHeaders = new Headers();
        for (const [key, value] of response.headers.entries()) {
          const lowerKey = key.toLowerCase();
          if (
            lowerKey === "x-frame-options" ||
            lowerKey === "content-security-policy" ||
            lowerKey === "content-security-policy-report-only" ||
            lowerKey === "clear-site-data" ||
            lowerKey === "cross-origin-embedder-policy" ||
            lowerKey === "cross-origin-opener-policy" ||
            lowerKey === "cross-origin-resource-policy" ||
            lowerKey === "access-control-allow-origin" ||
            lowerKey === "x-webkit-csp" ||
            lowerKey === "frame-ancestors"
          ) {
            continue;
          }
          newHeaders.set(key, value);
        }

        // CORSヘッダーを最大レベルで適用
        newHeaders.set("Access-Control-Allow-Origin", "*");
        newHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
        newHeaders.set("Access-Control-Allow-Headers", "*");
        newHeaders.set("Access-Control-Expose-Headers", "*");

        // HTMLの場合は、相対パス崩れを防ぐために <base href="URL"> を挿入
        if (contentType.includes("text/html")) {
          let html = await response.text();
          html = html.replace(/<meta[^>]*http-equiv=["']?(Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "");
          const baseTag = \`<base href="\${formattedUrl}">\`;
          const baseTarget = '<base target="_self">';
          const interceptScript = \`
          <script>
            (function() {
              try {
                if (window.top !== window) {
                  window.top = window;
                }
              } catch(e) {}

              function extractCleanUrl(rawUrl) {
                if (!rawUrl) return rawUrl;
                try {
                  var parsed = new URL(rawUrl, window.location.href);
                  if (parsed.pathname === "/url" || parsed.pathname.endsWith("/url")) {
                    var target = parsed.searchParams.get("q") || parsed.searchParams.get("url");
                    if (target && /^https?:\\/\\//i.test(target)) {
                      rawUrl = target;
                      parsed = new URL(rawUrl);
                    }
                  }

                  if (/google\\.[a-z.]+/i.test(parsed.hostname) && !parsed.searchParams.has("igu")) {
                    parsed.searchParams.set("igu", "1");
                    return parsed.toString();
                  }
                } catch(e) {}
                return rawUrl;
              }

              function navigateParent(cleanUrl) {
                if (!cleanUrl) return;
                if (window.parent && window.parent !== window) {
                  window.parent.postMessage({
                    type: "IFRAME_NAVIGATE",
                    url: cleanUrl
                  }, "*");
                }
              }

              function handleLinkInteraction(e) {
                var curr = e.target;
                var anchor = null;
                while (curr && curr !== document && curr !== document.body) {
                  if (curr.tagName === "A") {
                    anchor = curr;
                    break;
                  }
                  curr = curr.parentElement;
                }
                if (anchor) {
                  var rawHref = anchor.getAttribute("href") || anchor.href;
                  if (rawHref && !rawHref.startsWith("javascript:") && !rawHref.startsWith("#")) {
                    var fullHref = anchor.href || rawHref;
                    var cleanHref = extractCleanUrl(fullHref);
                    if (cleanHref) {
                      navigateParent(cleanHref);
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
                      return false;
                    }
                  }
                }
              }

              window.addEventListener("mousedown", handleLinkInteraction, true);
              window.addEventListener("touchstart", handleLinkInteraction, true);
              window.addEventListener("click", handleLinkInteraction, true);

              window.open = function(url) {
                if (url) {
                  var clean = extractCleanUrl(url);
                  navigateParent(clean);
                }
                return null;
              };

              try {
                if (window.location) {
                  var origAssign = window.location.assign;
                  window.location.assign = function(url) {
                    if (url) {
                      var clean = extractCleanUrl(url);
                      navigateParent(clean);
                      return;
                    }
                    try { origAssign.call(window.location, url); } catch(e) {}
                  };
                  var origReplace = window.location.replace;
                  window.location.replace = function(url) {
                    if (url) {
                      var clean = extractCleanUrl(url);
                      navigateParent(clean);
                      return;
                    }
                    try { origReplace.call(window.location, url); } catch(e) {}
                  };
                }
              } catch(e) {}

              window.addEventListener("submit", function(e) {
                var form = e.target;
                if (form && form.action) {
                  var actionUrl = form.action;
                  var method = (form.method || "get").toLowerCase();
                  if (method === "get") {
                    var formData = new FormData(form);
                    var params = new URLSearchParams();
                    for (var pair of formData.entries()) {
                      if (pair[0]) params.append(pair[0], pair[1]);
                    }
                    var separator = actionUrl.includes("?") ? "&" : "?";
                    var fullUrl = actionUrl + separator + params.toString();
                    var cleanFullUrl = extractCleanUrl(fullUrl);
                    navigateParent(cleanFullUrl);
                    e.preventDefault();
                    e.stopPropagation();
                    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
                  }
                }
              }, true);
            })();
          </script>
          \`;
          const injection = \`\\n\${baseTag}\\n\${baseTarget}\\n\${interceptScript}\\n\`;

          if (html.includes("<head>")) {
            html = html.replace("<head>", \`<head>\${injection}\`);
          } else if (html.includes("<HEAD>")) {
            html = html.replace("<HEAD>", \`<HEAD>\${injection}\`);
          } else if (html.includes("<html>")) {
            html = html.replace("<html>", \`<html><head>\${injection}</head>\`);
          } else {
            html = injection + html;
          }

          return new Response(html, {
            status: response.status,
            headers: newHeaders
          });
        } else {
          const body = await response.arrayBuffer();
          return new Response(body, {
            status: response.status,
            headers: newHeaders
          });
        }

      } catch (err) {
        return new Response("Proxy error: " + err.message, { status: 500 });
      }
    }

    return new Response("Not Found", { status: 404 });
  }
};`,

  wranglerToml: `# Cloudflare Workers 設定ファイル (wrangler.toml)

name = "foxtab-proxy"
main = "src/index.js"
compatibility_date = "2026-07-17"
`
};
