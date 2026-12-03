import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Home, Search, Globe, Settings, Star, Bookmark, Plus, Trash2, ChevronDown, Columns2 } from "lucide-react";
import { TabState, AppSettings, FavoriteItem, SearchEngine } from "../types";
import { getFaviconUrl, getDomainHostname } from "../utils/favorites";
import { SEARCH_ENGINES } from "../utils/urlHelper";

interface BrowserToolbarProps {
  activeTab: TabState;
  onNavigateHistory: (direction: number) => void;
  onRefresh: () => void;
  onGoHome: () => void;
  onSearch: (query: string) => void;
  onOpenExport: () => void;
  onToggleProxy?: () => void;
  settings: AppSettings;
  onChangeSettings?: (settings: AppSettings) => void;
  onOpenSettings: () => void;
  favorites: FavoriteItem[];
  onToggleFavorite: (title: string, url: string) => void;
  onRemoveFavorite: (id: string) => void;
  onAddFavorite: (title: string, url: string) => void;
  isSplitMode?: boolean;
  onToggleSplitMode?: () => void;
}

export default function BrowserToolbar({
  activeTab,
  onNavigateHistory,
  onRefresh,
  onGoHome,
  onSearch,
  onOpenExport,
  onToggleProxy,
  settings,
  onChangeSettings,
  onOpenSettings,
  favorites,
  onToggleFavorite,
  onRemoveFavorite,
  onAddFavorite,
  isSplitMode = false,
  onToggleSplitMode,
}: BrowserToolbarProps) {
  const [inputValue, setInputValue] = useState(activeTab.url);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isEngineMenuOpen, setIsEngineMenuOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const favoritesRef = useRef<HTMLDivElement>(null);
  const engineMenuRef = useRef<HTMLDivElement>(null);

  // アクティブなタブのURL（検索クエリやWebサイトURL）が変化したら、入力フィールドも同期する
  useEffect(() => {
    setInputValue(activeTab.url);
  }, [activeTab.url, activeTab.id]);

  // ポップアップの外側クリック判定
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (favoritesRef.current && !favoritesRef.current.contains(e.target as Node)) {
        setIsFavoritesOpen(false);
      }
      if (engineMenuRef.current && !engineMenuRef.current.contains(e.target as Node)) {
        setIsEngineMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputValue.trim();
    if (query) {
      onSearch(query);
    }
  };

  const currentUrl = activeTab.url || "";
  const isCurrentFavorite = Boolean(
    currentUrl && favorites.some((f) => f.url.toLowerCase() === currentUrl.toLowerCase())
  );

  const handleStarClick = () => {
    if (!currentUrl) return;
    const titleToSave = activeTab.title && activeTab.title !== "新しいタブ" && activeTab.title !== "New Tab"
      ? activeTab.title
      : getDomainHostname(currentUrl);
    onToggleFavorite(titleToSave, currentUrl);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUrl.trim()) {
      const titleToSave = newTitle.trim() || getDomainHostname(newUrl);
      onAddFavorite(titleToSave, newUrl.trim());
      setNewTitle("");
      setNewUrl("");
      setShowAddModal(false);
    }
  };

  const isJa = settings.lang === "ja";
  const isChrome = (settings.browserDesign || "firefox") === "chrome";
  const isBackDisabled = activeTab.historyIndex <= 0;
  const isForwardDisabled = activeTab.historyIndex >= activeTab.history.length - 1;

  // テーマ・ブラウザデザイン別のカラースタイルマッピング
  const firefoxThemes = {
    classic: {
      barBg: "bg-[#2b2a33]",
      border: "border-[#38383d]",
      inputBg: "bg-[#1c1b22]",
      inputBorder: "border-[#38383d]",
      focusRing: "focus-within:border-[#0060df] focus-within:ring-2 focus-within:ring-[#0060df]/25",
      btnHover: "hover:bg-[#38383d] text-gray-100",
      text: "text-gray-100",
      placeholder: "placeholder-gray-400",
      favBarBg: "bg-[#23222a]",
      popBg: "bg-[#1c1b22] text-gray-100 border-[#38383d]",
      accentBg: "bg-[#0060df] hover:bg-[#0051ba]",
      activeBtnBg: "bg-[#38383d]",
    },
    light: {
      barBg: "bg-[#f0f0f4]",
      border: "border-gray-300",
      inputBg: "bg-white",
      inputBorder: "border-gray-300",
      focusRing: "focus-within:border-[#0060df] focus-within:ring-2 focus-within:ring-[#0060df]/20",
      btnHover: "hover:bg-gray-200 text-gray-800 disabled:hover:bg-transparent",
      text: "text-gray-800",
      placeholder: "placeholder-gray-500",
      favBarBg: "bg-[#e5e5eb]",
      popBg: "bg-white text-gray-900 border-gray-200",
      accentBg: "bg-[#0060df] hover:bg-[#0051ba]",
      activeBtnBg: "bg-gray-200",
    },
    midnight: {
      barBg: "bg-[#16161a]",
      border: "border-gray-800",
      inputBg: "bg-[#0c0c0d]",
      inputBorder: "border-gray-800",
      focusRing: "focus-within:border-[#0060df] focus-within:ring-2 focus-within:ring-[#0060df]/25",
      btnHover: "hover:bg-[#232329] text-gray-100",
      text: "text-gray-100",
      placeholder: "placeholder-gray-500",
      favBarBg: "bg-[#111115]",
      popBg: "bg-[#16161a] text-gray-100 border-gray-800",
      accentBg: "bg-[#0060df] hover:bg-[#0051ba]",
      activeBtnBg: "bg-[#232329]",
    },
    sunset: {
      barBg: "bg-[#3c1e1e]",
      border: "border-red-950/40",
      inputBg: "bg-[#2a1414]",
      inputBorder: "border-red-950/20",
      focusRing: "focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-400/20",
      btnHover: "hover:bg-[#4d2727] text-gray-100",
      text: "text-gray-100",
      placeholder: "placeholder-gray-400",
      favBarBg: "bg-[#2f1717]",
      popBg: "bg-[#3c1e1e] text-gray-100 border-red-950/40",
      accentBg: "bg-[#0060df] hover:bg-[#0051ba]",
      activeBtnBg: "bg-[#4d2727]",
    },
  };

  const chromeThemes = {
    classic: {
      barBg: "bg-[#35363a]",
      border: "border-[#3c4043]",
      inputBg: "bg-[#202124]",
      inputBorder: "border-transparent",
      focusRing: "focus-within:border-[#8ab4f8] focus-within:ring-2 focus-within:ring-[#8ab4f8]/25 focus-within:bg-[#202124]",
      btnHover: "hover:bg-white/10 text-[#e8eaed]",
      text: "text-[#e8eaed]",
      placeholder: "placeholder-[#9aa0a6]",
      favBarBg: "bg-[#35363a]",
      popBg: "bg-[#292a2d] text-[#e8eaed] border-[#3c4043]",
      accentBg: "bg-[#1a73e8] hover:bg-[#1765cc]",
      activeBtnBg: "bg-white/15",
    },
    light: {
      barBg: "bg-white",
      border: "border-[#e0e2e6]",
      inputBg: "bg-[#f1f3f4]",
      inputBorder: "border-transparent",
      focusRing: "focus-within:border-[#1a73e8] focus-within:ring-2 focus-within:ring-[#1a73e8]/20 focus-within:bg-white focus-within:shadow-sm",
      btnHover: "hover:bg-black/5 text-[#3c4043] disabled:hover:bg-transparent",
      text: "text-[#202124]",
      placeholder: "placeholder-[#5f6368]",
      favBarBg: "bg-white",
      popBg: "bg-white text-[#202124] border-[#dadce0]",
      accentBg: "bg-[#1a73e8] hover:bg-[#1765cc]",
      activeBtnBg: "bg-black/10",
    },
    midnight: {
      barBg: "bg-[#16161a]",
      border: "border-gray-800",
      inputBg: "bg-[#0c0c0d]",
      inputBorder: "border-transparent",
      focusRing: "focus-within:border-[#8ab4f8] focus-within:ring-2 focus-within:ring-[#8ab4f8]/25",
      btnHover: "hover:bg-white/10 text-gray-100",
      text: "text-gray-100",
      placeholder: "placeholder-gray-500",
      favBarBg: "bg-[#16161a]",
      popBg: "bg-[#16161a] text-gray-100 border-gray-800",
      accentBg: "bg-[#1a73e8] hover:bg-[#1765cc]",
      activeBtnBg: "bg-white/15",
    },
    sunset: {
      barBg: "bg-[#3c1e1e]",
      border: "border-red-950/40",
      inputBg: "bg-[#2a1414]",
      inputBorder: "border-transparent",
      focusRing: "focus-within:border-orange-300 focus-within:ring-2 focus-within:ring-orange-300/20",
      btnHover: "hover:bg-white/10 text-gray-100",
      text: "text-gray-100",
      placeholder: "placeholder-gray-400",
      favBarBg: "bg-[#3c1e1e]",
      popBg: "bg-[#3c1e1e] text-gray-100 border-red-950/40",
      accentBg: "bg-[#1a73e8] hover:bg-[#1765cc]",
      activeBtnBg: "bg-white/15",
    },
  };

  const themeMap = isChrome ? chromeThemes : firefoxThemes;
  const styles = themeMap[settings.theme] || themeMap.classic;
  const currentEngineId = settings.searchEngine || "google";
  const currentEngine = SEARCH_ENGINES[currentEngineId] || SEARCH_ENGINES.google;

  const handleSelectEngine = (engine: SearchEngine) => {
    if (onChangeSettings) {
      onChangeSettings({ ...settings, searchEngine: engine });
    }
    setIsEngineMenuOpen(false);
  };

  const t = {
    back: isJa ? "戻る" : "Back",
    forward: isJa ? "進む" : "Forward",
    reload: isJa ? "再読み込み" : "Reload",
    home: isJa ? "ホーム" : "Home",
    placeholder: isJa 
      ? `${currentEngine.name} で検索、または URL を入力` 
      : `Search with ${currentEngine.name} or enter URL`,
    execute: isJa ? "検索・移動を実行" : "Search or Go",
    settings: isJa ? "ブラウザの設定・デザイン" : "Browser Settings & Design",
    favorites: isJa ? "お気に入り" : "Favorites",
    addCurrentFav: isJa ? "このページをお気に入りに追加/解除" : "Bookmark this page",
    noFavs: isJa ? "お気に入りがまだ登録されていません" : "No favorites added yet",
    addNewFav: isJa ? "お気に入りを追加" : "Add Favorite",
    siteTitle: isJa ? "サイト名" : "Site Title",
    siteUrl: isJa ? "URL" : "URL",
    add: isJa ? "追加" : "Add",
    cancel: isJa ? "キャンセル" : "Cancel",
  };

  const iconBtnShape = isChrome ? "p-2 rounded-full" : "p-1.5 rounded-md";

  return (
    <div className="flex flex-col select-none">
      {/* メインツールバー */}
      <div className={`flex items-center gap-2.5 px-3.5 ${isChrome ? "py-1.5" : "py-2"} border-b transition-colors duration-200 ${styles.barBg} ${styles.border}`}>
        
        {/* 戻る・進む・リロード・ホーム */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onNavigateHistory(-1)}
            disabled={isBackDisabled}
            className={`${iconBtnShape} disabled:text-gray-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer ${styles.btnHover}`}
            title={t.back}
            id="toolbar-back-btn"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigateHistory(1)}
            disabled={isForwardDisabled}
            className={`${iconBtnShape} disabled:text-gray-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer ${styles.btnHover}`}
            title={t.forward}
            id="toolbar-forward-btn"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onRefresh}
            className={`${iconBtnShape} transition-colors cursor-pointer ${styles.btnHover}`}
            title={t.reload}
            id="toolbar-refresh-btn"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={onGoHome}
            className={`${iconBtnShape} transition-colors cursor-pointer ${styles.btnHover}`}
            title={t.home}
            id="toolbar-home-btn"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* アドレスバー（Chrome: ピル型Omnibox / Firefox: Protonアドレスバー） */}
        <form 
          onSubmit={handleSubmit} 
          className={`flex-1 flex items-center border transition-all relative ${
            isChrome ? "rounded-full px-3 py-1.5" : "rounded-md px-2.5 py-1"
          } ${styles.inputBg} ${styles.inputBorder} ${styles.focusRing}`}
        >
          {/* 検索エンジン切り替えボタン */}
          <div className="relative mr-2 flex-shrink-0" ref={engineMenuRef}>
            <button
              type="button"
              onClick={() => setIsEngineMenuOpen(!isEngineMenuOpen)}
              className={`flex items-center gap-1 px-2 py-0.5 border text-[11px] font-bold transition-all cursor-pointer ${
                isChrome ? "rounded-full" : "rounded"
              } ${currentEngine.badgeBg} hover:opacity-90`}
              title={isJa ? `検索エンジン: ${currentEngine.name} (クリックで変更)` : `Search Engine: ${currentEngine.name} (Click to change)`}
              id="toolbar-search-engine-btn"
            >
              <span>{currentEngine.badge}</span>
              <span className="hidden sm:inline font-semibold">{currentEngine.shortName}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {isEngineMenuOpen && (
              <div
                className={`absolute top-full left-0 mt-2 w-48 rounded-xl shadow-2xl border p-1.5 z-50 ${styles.popBg}`}
              >
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {isJa ? "検索エンジンを選択" : "Search Engine"}
                </div>
                {(Object.keys(SEARCH_ENGINES) as SearchEngine[]).map((engKey) => {
                  const eng = SEARCH_ENGINES[engKey];
                  const isSelected = engKey === currentEngineId;
                  return (
                    <button
                      key={engKey}
                      type="button"
                      onClick={() => handleSelectEngine(engKey)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                        isSelected
                          ? `${isChrome ? "bg-[#1a73e8]" : "bg-[#0060df]"} text-white`
                          : settings.theme === "light"
                            ? "hover:bg-gray-100 text-gray-700"
                            : "hover:bg-white/10 text-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{eng.badge}</span>
                        <span>{eng.name}</span>
                      </div>
                      {isSelected && <span className="text-[10px] font-bold">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.placeholder}
            className={`bg-transparent text-sm outline-none w-full ${styles.text} ${styles.placeholder}`}
            id="toolbar-address-input"
          />

          {/* お気に入り追加/解除 (星★) ボタン */}
          {currentUrl && activeTab.viewMode !== "home" && activeTab.viewMode !== "export" && (
            <button
              type="button"
              onClick={handleStarClick}
              className={`p-1 rounded transition-transform active:scale-95 cursor-pointer ml-1 ${
                isCurrentFavorite ? "text-amber-400 hover:text-amber-300" : "text-gray-400 hover:text-gray-200"
              }`}
              title={t.addCurrentFav}
              id="toolbar-star-btn"
            >
              <Star className={`w-4 h-4 ${isCurrentFavorite ? "fill-amber-400" : ""}`} />
            </button>
          )}

          <button 
            type="submit" 
            className="text-gray-400 hover:text-white transition-colors ml-1 cursor-pointer p-0.5" 
            title={t.execute}
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* 右側アクションボタン */}
        <div className="flex items-center gap-1 flex-shrink-0 relative" ref={favoritesRef}>
          {/* お気に入りメニューボタン */}
          <button
            onClick={() => setIsFavoritesOpen(!isFavoritesOpen)}
            className={`${iconBtnShape} transition-colors cursor-pointer relative ${styles.btnHover} ${
              isFavoritesOpen ? `${styles.activeBtnBg} text-amber-400` : ""
            }`}
            title={t.favorites}
            id="toolbar-favorites-btn"
          >
            <Bookmark className="w-4 h-4 text-amber-400" />
          </button>

          {/* お気に入りドロップダウンポップオーバー */}
          {isFavoritesOpen && (
            <div className={`absolute top-full right-0 mt-2 w-80 rounded-xl shadow-2xl border p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${styles.popBg}`}>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-700/50">
                <div className="flex items-center gap-2 font-semibold text-xs">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>{t.favorites}</span>
                  <span className="bg-amber-400/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {favorites.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className={`flex items-center gap-1 text-[11px] ${styles.accentBg} text-white px-2.5 py-1 ${isChrome ? "rounded-full" : "rounded"} transition-colors cursor-pointer`}
                  id="popover-add-fav-btn"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t.addNewFav}</span>
                </button>
              </div>

              {/* 追加フォームダイアログ */}
              {showAddModal && (
                <form onSubmit={handleAddSubmit} className="mb-3 p-2.5 bg-black/20 rounded-lg border border-gray-700/50 space-y-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={t.siteTitle}
                    className="w-full text-xs px-2.5 py-1.5 rounded bg-black/40 border border-gray-600 outline-none text-white focus:border-[#0060df]"
                    autoFocus
                  />
                  <input
                    type="text"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full text-xs px-2.5 py-1.5 rounded bg-black/40 border border-gray-600 outline-none text-white focus:border-[#0060df]"
                  />
                  <div className="flex justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="text-[11px] px-2 py-1 rounded hover:bg-gray-700/50 text-gray-400"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      className="text-[11px] px-2.5 py-1 rounded bg-[#0060df] hover:bg-[#0051ba] text-white font-medium"
                    >
                      {t.add}
                    </button>
                  </div>
                </form>
              )}

              {/* リスト */}
              <div className="max-h-64 overflow-y-auto space-y-1 scrollbar-none pr-1">
                {favorites.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center py-4">{t.noFavs}</p>
                ) : (
                  favorites.map((fav) => {
                    const favicon = getFaviconUrl(fav.url);
                    return (
                      <div
                        key={fav.id}
                        className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer text-xs"
                        onClick={() => {
                          onSearch(fav.url);
                          setIsFavoritesOpen(false);
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {favicon ? (
                            <img
                              src={favicon || undefined}
                              alt=""
                              className="w-4 h-4 rounded flex-shrink-0"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          )}
                          <div className="truncate">
                            <div className="font-medium truncate text-left">{fav.title}</div>
                            <div className="text-[10px] text-gray-400 truncate text-left">{fav.url}</div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveFavorite(fav.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-400 rounded transition-opacity"
                          title="削除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}



          {/* 2分割ビュー切り替えボタン */}
          {onToggleSplitMode && (
            <button
              type="button"
              onClick={onToggleSplitMode}
              className={`${iconBtnShape} transition-colors cursor-pointer flex items-center gap-1 ${
                isSplitMode
                  ? isChrome
                    ? "bg-[#1a73e8]/25 text-[#8ab4f8]"
                    : "bg-[#0060df]/25 text-[#00ddff]"
                  : styles.btnHover
              }`}
              title={isJa ? (isSplitMode ? "画面分割を終了" : "画面を2分割") : isSplitMode ? "Exit Split View" : "Split View"}
              id="toolbar-split-btn"
            >
              <Columns2 className="w-4 h-4" />
            </button>
          )}

          {/* カスタマイズ設定ボタン */}
          <button
            onClick={onOpenSettings}
            className={`${iconBtnShape} transition-colors cursor-pointer ${styles.btnHover}`}
            title={t.settings}
            id="toolbar-settings-btn"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* お気に入りバー (Favorites / Bookmarks Bar) */}
      {settings.showBookmarksBar !== false && (
        <div className={`flex items-center gap-1 px-3 py-1 border-b text-xs overflow-x-auto scrollbar-none transition-colors duration-200 ${styles.favBarBg} ${styles.border}`}>
          <div className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-none py-0.5">
            {favorites.map((fav) => {
              const favicon = getFaviconUrl(fav.url);
              return (
                <button
                  key={fav.id}
                  onClick={() => onSearch(fav.url)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs whitespace-nowrap transition-colors cursor-pointer max-w-[160px] group border border-transparent ${
                    isChrome ? "rounded-full" : "rounded-md"
                  } ${styles.btnHover}`}
                  title={`${fav.title} (${fav.url})`}
                >
                  {favicon ? (
                    <img
                      src={favicon || undefined}
                      alt=""
                      className="w-3.5 h-3.5 rounded flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="truncate">{fav.title}</span>
                </button>
              );
            })}

            {/* バー上のクイック追加ボタン */}
            <button
              onClick={() => {
                setIsFavoritesOpen(true);
                setShowAddModal(true);
              }}
              className={`p-1 text-gray-400 hover:text-white transition-colors cursor-pointer ${
                isChrome ? "rounded-full" : "rounded-md"
              } ${styles.btnHover}`}
              title={t.addNewFav}
              id="bookmarks-bar-add-btn"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
