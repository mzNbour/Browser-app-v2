import React, { useState } from "react";
import { ArrowRight, Settings, Plus, Star, Globe, Trash2, X, ChevronDown, Search } from "lucide-react";
import { AppSettings, FavoriteItem, SearchEngine, BrowserDesign } from "../types";
import { getFaviconUrl, getDomainHostname } from "../utils/favorites";
import { SEARCH_ENGINES } from "../utils/urlHelper";

interface BrowserNewTabProps {
  onSearch: (query: string) => void;
  settings: AppSettings;
  onChangeSettings?: (settings: AppSettings) => void;
  onOpenSettings: () => void;
  favorites: FavoriteItem[];
  onRemoveFavorite: (id: string) => void;
  onAddFavorite: (title: string, url: string) => void;
}

export function ChromeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#EA4335" />
      <path d="M12 12 L21.4 8.5 A10 10 0 0 1 12 22 Z" fill="#34A853" />
      <path d="M12 12 L12 22 A10 10 0 0 1 3.3 7 Z" fill="#FBBC05" />
      <path d="M12 7 L21.4 8.5 A10 10 0 0 0 3.3 7 L7.5 14 Z" fill="#EA4335" />
      <circle cx="12" cy="12" r="4.6" fill="#FFFFFF" />
      <circle cx="12" cy="12" r="3.6" fill="#1A73E8" />
    </svg>
  );
}

export function FirefoxFoxIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="foxGradOuter" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF980E" />
          <stop offset="55%" stopColor="#FF5A2D" />
          <stop offset="100%" stopColor="#D61F69" />
        </linearGradient>
        <linearGradient id="foxGradCore" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00DDFF" />
          <stop offset="100%" stopColor="#0060DF" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12.5" r="7" fill="url(#foxGradCore)" />
      <path
        d="M19.8 8.2 C21.2 11.4 20.6 15.6 17.8 18.2 C14.6 21.1 9.4 21.1 6.2 18.1 C3.3 15.4 2.7 10.8 4.9 7.4 C6.1 5.5 8.1 4.1 10.2 3.5 C8.5 5.2 8.2 7.5 9.2 9.4 C10.1 8.4 11.8 8.1 13.4 8.6 C14.8 9.0 15.7 10.1 16.0 11.3 C16.7 9.9 16.6 8.2 15.9 6.9 C17.5 6.8 19.0 7.3 19.8 8.2 Z"
        fill="url(#foxGradOuter)"
      />
      <path
        d="M14.6 5.2 L17.3 3.4 L17.8 6.8 Z"
        fill="#FFBD4F"
      />
    </svg>
  );
}

export default function BrowserNewTab({
  onSearch,
  settings,
  onChangeSettings,
  onOpenSettings,
  favorites,
  onRemoveFavorite,
  onAddFavorite,
}: BrowserNewTabProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEngineMenu, setShowEngineMenu] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const isJa = settings.lang === "ja";
  const isChrome = (settings.browserDesign || "firefox") === "chrome";
  const currentEngineId = settings.searchEngine || "google";
  const currentEngine = SEARCH_ENGINES[currentEngineId] || SEARCH_ENGINES.google;

  const handleSelectEngine = (engine: SearchEngine) => {
    if (onChangeSettings) {
      onChangeSettings({ ...settings, searchEngine: engine });
    }
    setShowEngineMenu(false);
  };

  const handleDesignSwitch = (design: BrowserDesign) => {
    if (onChangeSettings && settings.browserDesign !== design) {
      onChangeSettings({ ...settings, browserDesign: design });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchValue.trim();
    if (query) {
      onSearch(query);
    }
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

  // テーマ・ブラウザデザイン別のスタイル
  const isLight = settings.theme === "light";
  const themeContainerClass = isChrome
    ? isLight
      ? "bg-white"
      : settings.theme === "midnight"
        ? "bg-[#0c0c0d]"
        : settings.theme === "sunset"
          ? "bg-[#3c1e1e]"
          : "bg-[#202124]"
    : isLight
      ? "bg-[#f0f0f4]"
      : settings.theme === "midnight"
        ? "bg-[#0c0c0d]"
        : settings.theme === "sunset"
          ? "bg-[#3c1e1e]"
          : "bg-[#2b2a33]";

  const cardBgClass = isLight
    ? "bg-white border-gray-200 hover:bg-gray-50 text-gray-800"
    : "bg-[#1c1b22] border-[#38383d] hover:bg-[#23222b] text-gray-100";

  const chromeTileHover = isLight
    ? "hover:bg-[#f1f3f4] text-[#202124]"
    : "hover:bg-white/10 text-[#e8eaed]";

  const chromeDiscBg = isLight
    ? "bg-[#f1f3f4]"
    : settings.theme === "midnight"
      ? "bg-[#16161a]"
      : settings.theme === "sunset"
        ? "bg-[#2a1414]"
        : "bg-[#303134]";

  const accentTextClass = isChrome
    ? isLight
      ? "text-[#1a73e8]"
      : "text-[#8ab4f8]"
    : "text-[#0060df]";

  return (
    <div className={`relative min-h-full w-full flex flex-col items-center justify-start px-6 pt-14 pb-20 select-none overflow-y-auto scrollbar-none transition-colors duration-200 ${themeContainerClass}`}>
      
      {/* 右上コントロール: デザイン切替 + 設定 */}
      <div className="absolute top-4 right-6 flex items-center gap-2.5 z-20">
        {onChangeSettings && (
          <div
            className={`flex items-center p-1 border shadow-sm ${
              isChrome ? "rounded-full" : "rounded-lg"
            } ${
              isLight
                ? "bg-white border-gray-200 text-gray-700"
                : "bg-[#1c1b22]/90 border-white/10 text-gray-300"
            }`}
            role="group"
            aria-label={isJa ? "ブラウザデザイン切り替え" : "Browser Design Switcher"}
          >
            <button
              type="button"
              onClick={() => handleDesignSwitch("firefox")}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isChrome ? "rounded-full" : "rounded-md"
              } ${
                !isChrome
                  ? isLight
                    ? "bg-[#0060df] text-white"
                    : "bg-[#0060df] text-white"
                  : isLight
                    ? "hover:bg-gray-100 text-gray-600"
                    : "hover:bg-white/10 text-gray-300"
              }`}
              id="quick-design-firefox-btn"
            >
              <FirefoxFoxIcon className="w-3.5 h-3.5" />
              <span>Firefox</span>
            </button>
            <button
              type="button"
              onClick={() => handleDesignSwitch("chrome")}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isChrome ? "rounded-full" : "rounded-md"
              } ${
                isChrome
                  ? "bg-[#1a73e8] text-white"
                  : isLight
                    ? "hover:bg-gray-100 text-gray-600"
                    : "hover:bg-white/10 text-gray-300"
              }`}
              id="quick-design-chrome-btn"
            >
              <ChromeIcon className="w-3.5 h-3.5" />
              <span>Chrome</span>
            </button>
          </div>
        )}

        <button
          onClick={onOpenSettings}
          className={`text-xs border px-3 py-1.5 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap ${
            isChrome ? "rounded-full" : "rounded-lg"
          } ${
            isLight
              ? "bg-white text-gray-800 border-gray-200 hover:bg-gray-100"
              : "bg-[#1c1b22] hover:bg-[#38383d] border-[#4a4a4f]/40 text-gray-200"
          }`}
          title={isJa ? "ブラウザ設定を開く" : "Open Browser Settings"}
          id="personalize-btn"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{isJa ? "設定" : "Settings"}</span>
        </button>
      </div>

      {/* ブラウザタイトル / ブランドヘッダー */}
      <div className="flex flex-col items-center text-center mb-8 mt-6">
        {isChrome ? (
          <div className="flex items-center gap-3.5 select-none">
            <ChromeIcon className="w-11 h-11 md:w-12 md:h-12 drop-shadow-md" />
            <h1 className={`text-4xl md:text-5xl font-bold tracking-tight ${isLight ? "text-[#202124]" : "text-white"}`}>
              Chrome
            </h1>
          </div>
        ) : (
          <div className="flex items-center gap-3.5 select-none">
            <FirefoxFoxIcon className="w-11 h-11 md:w-12 md:h-12 drop-shadow-md" />
            <h1 className={`text-4xl md:text-5xl font-black tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] ${isLight ? "text-gray-900" : "text-white"}`}>
              Firefox
            </h1>
          </div>
        )}
      </div>

      {/* ホーム検索バー */}
      <form
        onSubmit={handleSubmit}
        className={`w-full max-w-2xl flex items-center border transition-all relative mb-9 ${
          isChrome
            ? `rounded-full px-4 py-3 ${
                isLight
                  ? "bg-white border-gray-200 shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] focus-within:border-[#1a73e8] focus-within:ring-4 focus-within:ring-[#1a73e8]/15"
                  : "bg-[#303134] border-white/10 shadow-xl hover:bg-[#36373b] focus-within:border-[#8ab4f8] focus-within:ring-4 focus-within:ring-[#8ab4f8]/20"
              }`
            : `rounded-xl px-4 py-2.5 shadow-2xl ${
                isLight
                  ? "bg-white border-gray-300 hover:border-gray-400 focus-within:border-[#0060df] focus-within:ring-4 focus-within:ring-blue-100"
                  : "bg-[#1c1b22] border-[#38383d] hover:border-[#5a5a5f] focus-within:border-[#0060df] focus-within:ring-4 focus-within:ring-[#0060df]/20"
              }`
        }`}
      >
        {/* 検索エンジン選択切り替えボタン */}
        <div className="relative mr-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowEngineMenu(!showEngineMenu)}
            className={`flex items-center gap-1 px-2.5 py-1 border text-xs font-bold transition-all cursor-pointer ${
              isChrome ? "rounded-full" : "rounded-lg"
            } ${currentEngine.badgeBg} hover:opacity-90`}
            title={isJa ? `検索エンジン: ${currentEngine.name} (クリックで変更)` : `Search Engine: ${currentEngine.name} (Click to change)`}
          >
            <span>{currentEngine.badge}</span>
            <span className="text-[11px] font-semibold">{currentEngine.shortName}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {/* 検索エンジン切り替えメニュー */}
          {showEngineMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowEngineMenu(false)}
              />
              <div className={`absolute top-full left-0 mt-2 w-48 rounded-xl shadow-2xl border p-1.5 z-40 animate-in fade-in duration-100 ${
                isLight ? "bg-white border-gray-200 text-gray-800" : "bg-[#1c1b22] border-[#38383d] text-gray-100"
              }`}>
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {isJa ? "検索エンジンを選択" : "Choose Search Engine"}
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
                          : isLight
                            ? "hover:bg-gray-100 text-gray-700"
                            : "hover:bg-[#2b2a33] text-gray-200"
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
            </>
          )}
        </div>

        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={isJa ? currentEngine.placeholderJa : currentEngine.placeholderEn}
          className={`bg-transparent text-base outline-none w-full font-sans ${
            isLight ? "text-gray-950 placeholder-gray-500" : "text-gray-100 placeholder-gray-400"
          }`}
          id="newtab-search-input"
          autoFocus
        />

        <button
          type="submit"
          className={`transition-colors ml-2 cursor-pointer flex items-center justify-center p-1.5 ${
            isChrome ? "rounded-full" : "rounded-md"
          } ${
            isLight
              ? "hover:bg-gray-100 text-gray-500 hover:text-gray-900"
              : "text-gray-400 hover:text-white hover:bg-white/10"
          }`}
          title={isJa ? "検索を実行" : "Search"}
        >
          {isChrome ? <Search className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
        </button>
      </form>

      {/* お気に入り (Top Sites / Shortcuts) グリッド */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className={`flex items-center gap-2 text-xs font-bold tracking-wider uppercase ${isLight ? "text-gray-500" : "text-gray-400"}`}>
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{isJa ? "ショートカット / お気に入り" : "Shortcuts & Favorites"}</span>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className={`flex items-center gap-1 text-xs ${accentTextClass} hover:underline cursor-pointer font-medium`}
            id="newtab-add-fav-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isJa ? "ショートカットを追加" : "Add Shortcut"}</span>
          </button>
        </div>

        {isChrome ? (
          /* Chrome スタイル: 円形アイコン + センターラベル */
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {favorites.map((fav) => {
              const favicon = getFaviconUrl(fav.url);
              return (
                <div
                  key={fav.id}
                  onClick={() => onSearch(fav.url)}
                  className={`group relative flex flex-col items-center justify-start p-3 rounded-xl transition-colors cursor-pointer ${chromeTileHover}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 overflow-hidden shadow-sm ${chromeDiscBg}`}>
                    {favicon ? (
                      <img
                        src={favicon || undefined}
                        alt=""
                        className="w-6 h-6 object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <Globe className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <span className="text-xs font-medium truncate w-full text-center px-1">
                    {fav.title}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(fav.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 absolute top-1.5 right-1.5 p-1 text-gray-400 hover:text-red-400 rounded-full transition-opacity"
                    title={isJa ? "削除" : "Remove"}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            <button
              onClick={() => setShowAddModal(true)}
              className={`flex flex-col items-center justify-start p-3 rounded-xl transition-colors cursor-pointer ${chromeTileHover}`}
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${chromeDiscBg}`}>
                <Plus className={`w-5 h-5 ${accentTextClass}`} />
              </div>
              <span className="text-xs font-medium opacity-80">
                {isJa ? "追加" : "Add shortcut"}
              </span>
            </button>
          </div>
        ) : (
          /* Firefox (Fox) スタイル: Proton角丸カードタイル */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {favorites.map((fav) => {
              const favicon = getFaviconUrl(fav.url);
              return (
                <div
                  key={fav.id}
                  onClick={() => onSearch(fav.url)}
                  className={`group relative flex items-center gap-3 p-3 rounded-xl border shadow-md transition-all cursor-pointer hover:-translate-y-0.5 ${cardBgClass}`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden p-1.5 border ${
                    isLight ? "bg-gray-100 border-gray-200" : "bg-black/20 border-white/5"
                  }`}>
                    {favicon ? (
                      <img
                        src={favicon || undefined}
                        alt=""
                        className="w-5 h-5 object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <Globe className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="font-semibold text-xs truncate text-left">{fav.title}</div>
                    <div className="text-[10px] text-gray-400 truncate text-left">{getDomainHostname(fav.url)}</div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(fav.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1 text-gray-400 hover:text-red-400 rounded transition-opacity"
                    title={isJa ? "削除" : "Remove"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            <button
              onClick={() => setShowAddModal(true)}
              className={`flex items-center gap-3 p-3 rounded-xl border border-dashed shadow-sm transition-all cursor-pointer hover:border-[#0060df] ${
                isLight
                  ? "border-gray-300 hover:bg-blue-50/50 text-gray-600"
                  : "border-gray-700 hover:bg-[#0060df]/10 text-gray-400 hover:text-white"
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-gray-500/10 flex items-center justify-center flex-shrink-0">
                <Plus className="w-5 h-5 text-[#0060df]" />
              </div>
              <div className="text-xs font-semibold text-left">{isJa ? "追加" : "Add"}</div>
            </button>
          </div>
        )}
      </div>

      {/* 追加モーダル */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border ${
            isLight ? "bg-white text-gray-900 border-gray-200" : "bg-[#1c1b22] text-gray-100 border-[#38383d]"
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-700/40 mb-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{isJa ? "お気に入りを追加" : "Add to Favorites"}</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded hover:bg-gray-700/50 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">{isJa ? "サイトタイトル (任意)" : "Title (Optional)"}</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isJa ? "例: Google" : "e.g., Google"}
                  className={`w-full text-sm px-3.5 py-2.5 rounded-lg border outline-none ${
                    isLight
                      ? "bg-gray-50 border-gray-300 text-gray-900 focus:border-[#0060df]"
                      : "bg-[#0c0c0d] border-gray-700 text-white focus:border-[#0060df]"
                  }`}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">URL (必須)</label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://example.com"
                  className={`w-full text-sm px-3.5 py-2.5 rounded-lg border outline-none ${
                    isLight
                      ? "bg-gray-50 border-gray-300 text-gray-900 focus:border-[#0060df]"
                      : "bg-[#0c0c0d] border-gray-700 text-white focus:border-[#0060df]"
                  }`}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg hover:bg-gray-700/40 text-gray-400"
                >
                  {isJa ? "キャンセル" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-xs font-bold rounded-lg text-white shadow-md cursor-pointer ${
                    isChrome ? "bg-[#1a73e8] hover:bg-[#1765cc]" : "bg-[#0060df] hover:bg-[#0051ba]"
                  }`}
                >
                  {isJa ? "保存する" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
