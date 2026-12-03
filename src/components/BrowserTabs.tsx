import React from "react";
import { TabState, AppSettings } from "../types";
import { Plus, X, Globe, Server, Loader2 } from "lucide-react";

interface BrowserTabsProps {
  tabs: TabState[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string, e: React.MouseEvent) => void;
  onAddTab: () => void;
  settings: AppSettings;
  isSplitMode?: boolean;
  leftTabId?: string | null;
  rightTabId?: string | null;
}

export default function BrowserTabs({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onAddTab,
  settings,
  isSplitMode = false,
  leftTabId = null,
  rightTabId = null,
}: BrowserTabsProps) {
  const isJa = settings.lang === "ja";
  const isVertical = settings.tabLayout === "vertical";
  const isChrome = (settings.browserDesign || "firefox") === "chrome";

  const renderSplitBadge = (tabId: string) => {
    if (!isSplitMode) return null;
    if (tabId === leftTabId) {
      return (
        <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-[#1a73e8]/25 text-[#8ab4f8] border border-[#1a73e8]/40 shrink-0">
          {isJa ? "左" : "L"}
        </span>
      );
    }
    if (tabId === rightTabId) {
      return (
        <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
          {isJa ? "右" : "R"}
        </span>
      );
    }
    return null;
  };

  // テーマ・ブラウザデザイン別の色合いマッピング
  const firefoxThemes = {
    classic: {
      barBg: "bg-[#1c1b22]",
      border: "border-[#38383d]",
      activeTab: "bg-[#2b2a33] text-gray-100 border border-[#4a4a55] shadow-[0_1px_4px_rgba(0,0,0,0.35)] z-10",
      activeTabVertical: "bg-[#2b2a33] text-gray-100 border border-[#4a4a55] shadow-sm z-10",
      inactiveTab: "text-gray-400 hover:bg-[#2b2a33]/60 hover:text-gray-200 border border-transparent",
      btnHover: "hover:bg-[#2b2a33]",
      closeHover: "hover:bg-gray-700/60 text-gray-400 hover:text-gray-100",
      activeHex: "#2b2a33",
      dividerColor: "bg-[#38383d]",
      accentIcon: "text-[#00ddff]",
    },
    light: {
      barBg: "bg-[#e3e3e9]",
      border: "border-gray-300",
      activeTab: "bg-white text-gray-950 border border-gray-300/90 z-10 shadow-sm",
      activeTabVertical: "bg-white text-gray-950 border border-gray-300/90 z-10 shadow-sm",
      inactiveTab: "text-gray-600 hover:bg-white/50 hover:text-gray-900 border border-transparent",
      btnHover: "hover:bg-white/60 text-gray-700",
      closeHover: "hover:bg-gray-200 text-gray-500 hover:text-gray-900",
      activeHex: "#ffffff",
      dividerColor: "bg-gray-300",
      accentIcon: "text-[#0060df]",
    },
    midnight: {
      barBg: "bg-[#16161a]",
      border: "border-gray-800",
      activeTab: "bg-[#232329] text-gray-100 border border-gray-700/80 shadow-sm z-10",
      activeTabVertical: "bg-[#232329] text-gray-100 border border-gray-700/80 shadow-sm z-10",
      inactiveTab: "text-gray-400 hover:bg-[#232329]/50 hover:text-gray-200 border border-transparent",
      btnHover: "hover:bg-[#232329]",
      closeHover: "hover:bg-gray-800 text-gray-400 hover:text-gray-100",
      activeHex: "#232329",
      dividerColor: "bg-gray-800",
      accentIcon: "text-[#00ddff]",
    },
    sunset: {
      barBg: "bg-[#2a1414]",
      border: "border-red-950/40",
      activeTab: "bg-[#3c1e1e] text-gray-100 border border-red-900/50 shadow-sm z-10",
      activeTabVertical: "bg-[#3c1e1e] text-gray-100 border border-red-900/50 shadow-sm z-10",
      inactiveTab: "text-gray-400 hover:bg-[#3c1e1e]/50 hover:text-gray-200 border border-transparent",
      btnHover: "hover:bg-[#3c1e1e]",
      closeHover: "hover:bg-red-900/40 text-gray-400 hover:text-gray-100",
      activeHex: "#3c1e1e",
      dividerColor: "bg-red-900/40",
      accentIcon: "text-orange-300",
    },
  };

  const chromeThemes = {
    classic: {
      barBg: "bg-[#202124]",
      border: "border-[#3c4043]",
      activeTab: "bg-[#35363a] text-[#e8eaed] z-10",
      activeTabVertical: "bg-[#a8c7fa]/20 text-[#d3e3fd] font-semibold z-10",
      inactiveTab: "text-[#9aa0a6] hover:bg-[#2d2e31] hover:text-[#e8eaed]",
      btnHover: "hover:bg-[#3c4043] text-[#e8eaed]",
      closeHover: "hover:bg-white/15 text-[#9aa0a6] hover:text-white",
      activeHex: "#35363a",
      dividerColor: "bg-[#494c50]",
      accentIcon: "text-[#8ab4f8]",
    },
    light: {
      barBg: "bg-[#dee1e6]",
      border: "border-[#dadce0]",
      activeTab: "bg-white text-[#202124] z-10",
      activeTabVertical: "bg-[#d3e3fd] text-[#041e49] font-semibold z-10",
      inactiveTab: "text-[#5f6368] hover:bg-white/55 hover:text-[#202124]",
      btnHover: "hover:bg-black/10 text-[#3c4043]",
      closeHover: "hover:bg-black/10 text-[#5f6368] hover:text-[#202124]",
      activeHex: "#ffffff",
      dividerColor: "bg-[#bdc1c6]",
      accentIcon: "text-[#1a73e8]",
    },
    midnight: {
      barBg: "bg-[#0c0c0d]",
      border: "border-gray-800",
      activeTab: "bg-[#16161a] text-gray-100 z-10",
      activeTabVertical: "bg-[#8ab4f8]/20 text-[#d3e3fd] font-semibold z-10",
      inactiveTab: "text-gray-400 hover:bg-[#1c1c21] hover:text-gray-200",
      btnHover: "hover:bg-[#232329] text-gray-200",
      closeHover: "hover:bg-white/15 text-gray-400 hover:text-white",
      activeHex: "#16161a",
      dividerColor: "bg-gray-700",
      accentIcon: "text-[#8ab4f8]",
    },
    sunset: {
      barBg: "bg-[#2a1414]",
      border: "border-red-950/40",
      activeTab: "bg-[#3c1e1e] text-gray-100 z-10",
      activeTabVertical: "bg-orange-400/20 text-orange-100 font-semibold z-10",
      inactiveTab: "text-gray-300/80 hover:bg-[#3c1e1e]/60 hover:text-white",
      btnHover: "hover:bg-[#3c1e1e] text-gray-200",
      closeHover: "hover:bg-red-900/50 text-gray-300 hover:text-white",
      activeHex: "#3c1e1e",
      dividerColor: "bg-red-900/40",
      accentIcon: "text-orange-300",
    },
  };

  const themeMap = isChrome ? chromeThemes : firefoxThemes;
  const styles = themeMap[settings.theme] || themeMap.classic;

  const tooltipAdd = isJa ? "新しいタブを開く" : "Open a new tab";
  const tooltipClose = isJa ? "タブを閉じる" : "Close tab";

  const renderTabIcon = (tab: TabState) => {
    if (tab.isLoading) {
      return <Loader2 className={`w-3.5 h-3.5 ${styles.accentIcon} animate-spin`} />;
    }
    if (tab.viewMode === "browser") {
      return <Globe className={`w-3.5 h-3.5 ${styles.accentIcon}`} />;
    }
    if (tab.viewMode === "export") {
      return <Server className="w-3.5 h-3.5 text-purple-400" />;
    }
    return <Globe className={`w-3.5 h-3.5 ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`} />;
  };

  // 1. 垂直（サイドバー）レイアウト
  if (isVertical) {
    return (
      <div className={`w-56 h-full flex flex-col p-3 border-r select-none shrink-0 transition-colors duration-200 ${styles.barBg} ${styles.border}`}>
        {/* サイドバーヘッダー（＋ボタン） */}
        <div className={`flex items-center justify-between pb-3 mb-2 border-b ${styles.border}`}>
          <span className={`text-[11px] font-bold tracking-wider uppercase opacity-75 ${settings.theme === "light" ? "text-gray-600" : "text-gray-400"}`}>
            {isJa ? "タブ一覧" : "Tabs"}
          </span>
          <button
            onClick={onAddTab}
            className={`p-1.5 transition-all cursor-pointer flex items-center justify-center ${
              isChrome ? "rounded-full" : "rounded-md"
            } ${styles.btnHover} ${settings.theme === "light" ? "text-gray-700" : "text-gray-300"}`}
            title={tooltipAdd}
            id="vertical-add-tab-btn"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* 垂直タブ一覧 */}
        <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto scrollbar-none">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;

            return (
              <div
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`group flex items-center gap-2.5 text-xs font-normal cursor-pointer transition-all duration-150 relative select-none ${
                  isChrome ? "px-3.5 py-2 rounded-full" : "px-3 py-2.5 rounded-lg"
                } ${isActive ? styles.activeTabVertical : styles.inactiveTab}`}
                id={`browser-tab-vertical-${tab.id}`}
                title={tab.title}
              >
                <div className="flex-shrink-0">{renderTabIcon(tab)}</div>
                {renderSplitBadge(tab.id)}

                <span className="flex-1 truncate pr-1 select-none font-medium text-[11px] tracking-wide">
                  {tab.title}
                </span>

                {tabs.length > 1 && (
                  <button
                    onClick={(e) => onCloseTab(tab.id, e)}
                    className={`w-6 h-6 flex items-center justify-center transition-all flex-shrink-0 touch-manipulation ${
                      isChrome ? "rounded-full" : "rounded-md"
                    } ${
                      isActive
                        ? "opacity-100"
                        : "opacity-60 group-hover:opacity-100 focus:opacity-100"
                    } ${styles.closeHover}`}
                    title={tooltipClose}
                    aria-label={tooltipClose}
                    id={`close-tab-btn-vertical-${tab.id}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. 水平レイアウト（Chrome: 連結フォルダタブ / Firefox: Proton フローティングタブ）
  if (isChrome) {
    return (
      <div className={`flex items-end px-2.5 pt-2 pb-0 select-none h-11 transition-colors duration-200 ${styles.barBg}`}>
        {/* Chromeスタイル タブ並び */}
        <div className="flex items-end overflow-x-auto max-w-[calc(100%-44px)] scrollbar-none h-full gap-0.5">
          {tabs.map((tab, idx) => {
            const isActive = tab.id === activeTabId;
            const nextTab = tabs[idx + 1];
            const showDivider = !isActive && nextTab && nextTab.id !== activeTabId;

            return (
              <div key={tab.id} className="flex items-center h-full shrink-0">
                <div
                  onClick={() => onSelectTab(tab.id)}
                  className={`group relative flex items-center gap-2 px-3.5 text-xs cursor-pointer transition-colors duration-150 min-w-[130px] max-w-[200px] select-none ${
                    isActive
                      ? `h-full rounded-t-[10px] ${styles.activeTab}`
                      : `h-[calc(100%-6px)] mb-[3px] rounded-xl ${styles.inactiveTab}`
                  }`}
                  id={`browser-tab-${tab.id}`}
                  title={tab.title}
                >
                  {/* Chromeの底辺カーブフィレット（アクティブタブ左右） */}
                  {isActive && (
                    <>
                      <svg
                        className="pointer-events-none absolute -left-2 bottom-0 w-2 h-2"
                        viewBox="0 0 8 8"
                        aria-hidden="true"
                      >
                        <path d="M8 0 L8 8 L0 8 A8 8 0 0 0 8 0 Z" fill={styles.activeHex} />
                      </svg>
                      <svg
                        className="pointer-events-none absolute -right-2 bottom-0 w-2 h-2"
                        viewBox="0 0 8 8"
                        aria-hidden="true"
                      >
                        <path d="M0 0 L0 8 L8 8 A8 8 0 0 1 0 0 Z" fill={styles.activeHex} />
                      </svg>
                    </>
                  )}

                  <div className="flex-shrink-0">{renderTabIcon(tab)}</div>
                  {renderSplitBadge(tab.id)}

                  <span className="flex-1 truncate pr-0.5 select-none font-medium text-[11px] tracking-wide">
                    {tab.title}
                  </span>

                  {tabs.length > 1 && (
                    <button
                      onClick={(e) => onCloseTab(tab.id, e)}
                      className={`w-4 h-4 flex items-center justify-center rounded-full transition-all flex-shrink-0 touch-manipulation ${
                        isActive
                          ? "opacity-90"
                          : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                      } ${styles.closeHover}`}
                      title={tooltipClose}
                      aria-label={tooltipClose}
                      id={`close-tab-btn-${tab.id}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* 非アクティブタブ間のセパレータ */}
                {showDivider && (
                  <div className={`w-px h-4 mx-0.5 rounded-full opacity-60 ${styles.dividerColor}`} aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        {/* Chrome 丸形 ＋ ボタン */}
        <button
          onClick={onAddTab}
          className={`w-7 h-7 ml-1.5 mb-1 rounded-full transition-colors cursor-pointer flex items-center justify-center flex-shrink-0 ${styles.btnHover}`}
          title={tooltipAdd}
          id="new-tab-plus-btn"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Firefox (Fox) Protonスタイル水平タブ
  return (
    <div className={`flex items-center px-3 pt-1.5 pb-1.5 border-b select-none h-12 transition-colors duration-200 ${styles.barBg} ${styles.border}`}>
      {/* Proton フローティングタブ並び */}
      <div className="flex gap-1.5 overflow-x-auto max-w-[calc(100%-44px)] scrollbar-none items-center h-full">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;

          return (
            <div
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`group flex items-center gap-2 px-3 py-1.5 text-xs font-normal rounded-lg cursor-pointer transition-all duration-150 min-w-[125px] max-w-[190px] relative select-none ${
                isActive ? styles.activeTab : styles.inactiveTab
              }`}
              id={`browser-tab-${tab.id}`}
              title={tab.title}
            >
              <div className="flex-shrink-0">{renderTabIcon(tab)}</div>
              {renderSplitBadge(tab.id)}

              <span className="flex-1 truncate pr-1 select-none font-medium text-[11px] tracking-wide">
                {tab.title}
              </span>

              {tabs.length > 1 && (
                <button
                  onClick={(e) => onCloseTab(tab.id, e)}
                  className={`w-5 h-5 flex items-center justify-center rounded-md transition-all flex-shrink-0 touch-manipulation ${
                    isActive
                      ? "opacity-100"
                      : "opacity-60 group-hover:opacity-100 focus:opacity-100"
                  } ${styles.closeHover}`}
                  title={tooltipClose}
                  aria-label={tooltipClose}
                  id={`close-tab-btn-${tab.id}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Firefox スクエア丸角 ＋ ボタン */}
      <button
        onClick={onAddTab}
        className={`p-1.5 ml-2 rounded-md transition-colors cursor-pointer flex items-center justify-center flex-shrink-0 ${styles.btnHover} ${settings.theme === "light" ? "text-gray-700" : "text-gray-300"}`}
        title={tooltipAdd}
        id="new-tab-plus-btn"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
