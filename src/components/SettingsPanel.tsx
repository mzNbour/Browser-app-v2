import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Layout, Palette, Globe, Check, Bookmark, Star, Server, Link, Search, Monitor } from "lucide-react";
import { AppSettings, TabLayout, AppTheme, AppLang, SearchEngine, BrowserDesign } from "../types";
import { SEARCH_ENGINES } from "../utils/urlHelper";
import { ChromeIcon, FirefoxFoxIcon } from "./BrowserNewTab";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onChangeSettings: (settings: AppSettings) => void;
  onResetFavorites?: () => void;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onChangeSettings,
  onResetFavorites,
}: SettingsPanelProps) {
  const isJa = settings.lang === "ja";
  const currentDesign: BrowserDesign = settings.browserDesign || "firefox";
  const isChrome = currentDesign === "chrome";

  const handleDesignChange = (browserDesign: BrowserDesign) => {
    onChangeSettings({ ...settings, browserDesign });
  };

  const handleLayoutChange = (layout: TabLayout) => {
    onChangeSettings({ ...settings, tabLayout: layout });
  };

  const handleThemeChange = (theme: AppTheme) => {
    onChangeSettings({ ...settings, theme });
  };

  const handleLangChange = (lang: AppLang) => {
    onChangeSettings({ ...settings, lang });
  };

  const handleSearchEngineChange = (searchEngine: SearchEngine) => {
    onChangeSettings({ ...settings, searchEngine });
  };

  const handleBookmarksBarToggle = () => {
    onChangeSettings({ ...settings, showBookmarksBar: !settings.showBookmarksBar });
  };

  // テーマ色一覧
  const themesList: { id: AppTheme; nameJa: string; nameEn: string; colorClass: string; borderClass: string }[] = [
    {
      id: "classic",
      nameJa: "クラシック (Aboard)",
      nameEn: "Classic Dark",
      colorClass: "bg-[#2b2a33]",
      borderClass: "border-[#38383d]",
    },
    {
      id: "light",
      nameJa: "エレガント・ライト",
      nameEn: "Elegant Light",
      colorClass: "bg-[#f0f0f4]",
      borderClass: "border-gray-300",
    },
    {
      id: "midnight",
      nameJa: "ミッドナイト (漆黒)",
      nameEn: "Midnight Black",
      colorClass: "bg-[#0c0c0d]",
      borderClass: "border-gray-800",
    },
    {
      id: "sunset",
      nameJa: "サンセット (温もり)",
      nameEn: "Sunset Orange",
      colorClass: "bg-[#3c1e1e]",
      borderClass: "border-red-950/40",
    },
  ];

  const t = {
    title: isJa ? "ブラウザのカスタマイズ" : "Browser Customization",
    subtitle: isJa ? "ブラウザのデザイン・見た目や動作をパーソナライズします。" : "Personalize your browser design, theme, and behavior.",
    browserDesign: isJa ? "ブラウザのデザイン (Browser Style)" : "Browser Design",
    browserDesignDesc: isJa ? "Chrome スタイルまたは Firefox (Fox) スタイルから選択できます。" : "Switch the browser frame between Google Chrome and Firefox (Fox) styles.",
    designFirefoxTitle: "Firefox (Fox)",
    designFirefoxSub: isJa ? "フローティングタブ・角丸バー" : "Proton floating tabs",
    designChromeTitle: "Chrome",
    designChromeSub: isJa ? "連結タブ・ピル型アドレスバー" : "Connected tabs & pill bar",
    layout: isJa ? "タブの位置 (Layout)" : "Tab Layout",
    layoutDesc: isJa ? "タブバーの表示位置を水平または垂直に切り替えます。" : "Position tabs horizontally on top, or vertically in a sidebar.",
    layoutHorizontal: isJa ? "水平タブ (上部)" : "Horizontal Tabs (Top)",
    layoutVertical: isJa ? "垂直タブ (サイドバー)" : "Vertical Tabs (Sidebar)",
    theme: isJa ? "テーマカラー (Color Theme)" : "Color Theme",
    themeDesc: isJa ? "ブラウザ全体のテーマ配色を変更します。" : "Select the color palette for your browser interface.",
    bookmarksBar: isJa ? "お気に入りバー (Favorites Bar)" : "Favorites Bar",
    bookmarksBarDesc: isJa ? "ツールバーの下にお気に入りリンクを表示します。" : "Show favorite links directly under the address bar.",
    bookmarksBarShow: isJa ? "お気に入りバーを表示する" : "Show Favorites Bar",
    resetFavs: isJa ? "お気に入りをすべて消去" : "Clear All Favorites",
    lang: isJa ? "表示言語 (Language)" : "Display Language",
    langDesc: isJa ? "ブラウザのメニューや新規タブの表示言語です。" : "Choose your primary interface language.",
    searchEngine: isJa ? "既定の検索エンジン (Search Engine)" : "Default Search Engine",
    searchEngineDesc: isJa
      ? "キーワード検索時に使用する検索エンジンを選択します（Googleや外部サイトへの不意な転送を回避できます）。"
      : "Choose your preferred search engine for queries and address bar inputs.",
    proxySetting: isJa ? "バイパスプロキシ (Proxy Worker URL)" : "Bypass Proxy (Worker URL)",
    proxyDesc: isJa
      ? "Cloudflare Workers等のプロキシURL（例: https://shrill-union-5557.mozunbu0123.workers.dev）を設定すると、外部拒否サイトも解除して読み込みます。未設定時は内蔵プロキシを使用します。"
      : "Specify your Cloudflare Worker proxy URL. If left empty, internal proxy (/api/proxy) is used.",
    proxyPlaceholder: "https://shrill-union-5557.mozunbu0123.workers.dev",
    close: isJa ? "完了して閉じる" : "Save and Close",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* オーバーレイ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40"
          />

          {/* ドロワーパネル */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className={`fixed top-0 right-0 bottom-0 w-full sm:w-[420px] shadow-2xl z-50 flex flex-col border-l select-none ${
              settings.theme === "light"
                ? "bg-white text-gray-900 border-gray-200"
                : "bg-[#1c1b22] text-gray-100 border-[#38383d]"
            }`}
          >
            {/* ヘッダー */}
            <div className={`p-5 border-b flex items-center justify-between ${
              settings.theme === "light" ? "border-gray-200" : "border-[#38383d]"
            }`}>
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[#00ddff]" />
                  {t.title}
                </h2>
                <p className={`text-xs mt-1 ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.subtitle}
                </p>
              </div>
              <button
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  settings.theme === "light" ? "hover:bg-gray-100 text-gray-500" : "hover:bg-[#2b2a33] text-gray-400"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* コンテンツ */}
            <div className="flex-1 overflow-y-auto p-5 space-y-8 scrollbar-none">
              {/* 0. ブラウザデザイン (Chrome / Firefox Fox) */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Monitor className={`w-4 h-4 ${isChrome ? "text-[#8ab4f8]" : "text-[#00ddff]"}`} />
                  {t.browserDesign}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.browserDesignDesc}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {/* Firefox (Fox) カード */}
                  <button
                    type="button"
                    onClick={() => handleDesignChange("firefox")}
                    id="settings-design-firefox-btn"
                    className={`flex flex-col items-start p-3 rounded-xl border text-xs gap-2.5 transition-all cursor-pointer text-left ${
                      !isChrome
                        ? "border-[#0060df] bg-[#0060df]/10 shadow-sm ring-1 ring-[#0060df]/40"
                        : settings.theme === "light"
                          ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                          : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    {/* Firefox ミニUIプレビュー */}
                    <div className="w-full h-11 bg-[#1c1b22] rounded-lg p-1.5 flex flex-col gap-1 border border-white/10 overflow-hidden">
                      <div className="flex items-center gap-1">
                        <div className="h-2.5 w-9 rounded bg-[#2b2a33] border border-white/20 flex items-center px-1">
                          <div className="w-1.5 h-1 rounded-full bg-[#00ddff]" />
                        </div>
                        <div className="h-2.5 w-7 rounded bg-white/5" />
                      </div>
                      <div className="flex-1 bg-[#2b2a33] rounded flex items-center px-1.5 gap-1">
                        <div className="w-1.5 h-1.5 rounded-sm bg-gray-400" />
                        <div className="flex-1 h-2 bg-[#1c1b22] rounded-sm border border-[#0060df]/50" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1.5">
                        <FirefoxFoxIcon className="w-4 h-4 shrink-0" />
                        <span className={`font-bold ${!isChrome ? (settings.theme === "light" ? "text-[#0060df]" : "text-white") : ""}`}>
                          {t.designFirefoxTitle}
                        </span>
                      </div>
                      {!isChrome && <Check className="w-3.5 h-3.5 text-[#0060df]" />}
                    </div>
                    <span className={`text-[10px] leading-tight ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                      {t.designFirefoxSub}
                    </span>
                  </button>

                  {/* Chrome カード */}
                  <button
                    type="button"
                    onClick={() => handleDesignChange("chrome")}
                    id="settings-design-chrome-btn"
                    className={`flex flex-col items-start p-3 rounded-xl border text-xs gap-2.5 transition-all cursor-pointer text-left ${
                      isChrome
                        ? "border-[#1a73e8] bg-[#1a73e8]/10 shadow-sm ring-1 ring-[#1a73e8]/40"
                        : settings.theme === "light"
                          ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                          : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    {/* Chrome ミニUIプレビュー */}
                    <div className="w-full h-11 bg-[#202124] rounded-lg pt-1.5 px-1.5 flex flex-col gap-0 border border-white/10 overflow-hidden">
                      <div className="flex items-end gap-1 h-3">
                        <div className="h-full w-10 rounded-t-md bg-[#35363a] flex items-center px-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#8ab4f8]" />
                        </div>
                        <div className="h-2 w-7 rounded-md mb-0.5 bg-white/10" />
                      </div>
                      <div className="flex-1 bg-[#35363a] -mx-1.5 px-2 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                        <div className="flex-1 h-2.5 bg-[#202124] rounded-full border border-[#8ab4f8]/50" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1.5">
                        <ChromeIcon className="w-4 h-4 shrink-0" />
                        <span className={`font-bold ${isChrome ? (settings.theme === "light" ? "text-[#1a73e8]" : "text-white") : ""}`}>
                          {t.designChromeTitle}
                        </span>
                      </div>
                      {isChrome && <Check className="w-3.5 h-3.5 text-[#1a73e8]" />}
                    </div>
                    <span className={`text-[10px] leading-tight ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                      {t.designChromeSub}
                    </span>
                  </button>
                </div>
              </div>

              {/* 1. タブレイアウト */}
              <div className="space-y-3 pt-2 border-t border-gray-700/30">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Layout className="w-4 h-4 text-purple-400" />
                  {t.layout}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.layoutDesc}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleLayoutChange("horizontal")}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs gap-2 transition-all cursor-pointer ${
                      settings.tabLayout === "horizontal"
                        ? "border-[#0060df] bg-[#0060df]/10 text-[#0060df] font-semibold shadow-sm"
                        : settings.theme === "light"
                        ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    <div className="w-full h-8 bg-gray-800 rounded flex flex-col gap-1 p-1 overflow-hidden relative border border-white/5">
                      <div className="flex gap-0.5 w-full h-2">
                        <div className="bg-[#00ddff] w-4 rounded-sm" />
                        <div className="bg-gray-700 w-4 rounded-sm" />
                        <div className="bg-gray-700 w-4 rounded-sm" />
                      </div>
                      <div className="flex-1 bg-gray-900 rounded-sm" />
                    </div>
                    <span>{t.layoutHorizontal}</span>
                  </button>

                  <button
                    onClick={() => handleLayoutChange("vertical")}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs gap-2 transition-all cursor-pointer ${
                      settings.tabLayout === "vertical"
                        ? "border-[#0060df] bg-[#0060df]/10 text-[#0060df] font-semibold shadow-sm"
                        : settings.theme === "light"
                        ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    <div className="w-full h-8 bg-gray-800 rounded flex gap-1 p-1 overflow-hidden relative border border-white/5">
                      <div className="w-4 bg-gray-700 rounded-sm flex flex-col gap-0.5 p-0.5">
                        <div className="bg-[#00ddff] h-1 rounded-sm w-full" />
                        <div className="bg-gray-600 h-1 rounded-sm w-full" />
                        <div className="bg-gray-600 h-1 rounded-sm w-full" />
                      </div>
                      <div className="flex-1 bg-gray-900 rounded-sm" />
                    </div>
                    <span>{t.layoutVertical}</span>
                  </button>
                </div>
              </div>

              {/* 2. カラーテーマ */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Palette className="w-4 h-4 text-pink-400" />
                  {t.theme}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.themeDesc}
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {themesList.map((themeItem) => {
                    const isSelected = settings.theme === themeItem.id;
                    return (
                      <button
                        key={themeItem.id}
                        onClick={() => handleThemeChange(themeItem.id)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                          isSelected
                            ? "border-[#0060df] bg-[#0060df]/10 font-semibold"
                            : settings.theme === "light"
                            ? "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                            : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* ミニプレビューサークル */}
                          <div className={`w-6 h-6 rounded-full ${themeItem.colorClass} border ${themeItem.borderClass} flex-shrink-0 shadow-inner flex items-center justify-center`}>
                            {themeItem.id === "light" ? (
                              <div className="w-2.5 h-2.5 bg-[#1a1142] rounded-full" />
                            ) : (
                              <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full" />
                            )}
                          </div>
                          <span className="text-xs">
                            {isJa ? themeItem.nameJa : themeItem.nameEn}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#0060df]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. お気に入りバー (Favorites Bar) */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  {t.bookmarksBar}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.bookmarksBarDesc}
                </p>
                <button
                  onClick={handleBookmarksBarToggle}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                    settings.showBookmarksBar !== false
                      ? "border-[#0060df] bg-[#0060df]/10 font-semibold"
                      : settings.theme === "light"
                      ? "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                      : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bookmark className={`w-4 h-4 ${settings.showBookmarksBar !== false ? "text-amber-400" : "text-gray-400"}`} />
                    <span className="text-xs">{t.bookmarksBarShow}</span>
                  </div>
                  <div className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                    settings.showBookmarksBar !== false ? "bg-[#0060df]" : "bg-gray-600"
                  }`}>
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.showBookmarksBar !== false ? "translate-x-4" : "translate-x-0"
                    }`} />
                  </div>
                </button>

                {onResetFavorites && (
                  <button
                    onClick={onResetFavorites}
                    className={`w-full py-2 px-3 text-xs rounded-lg border transition-colors cursor-pointer text-center ${
                      settings.theme === "light"
                        ? "border-gray-200 hover:bg-gray-100 text-gray-600"
                        : "border-[#38383d] hover:bg-[#2b2a33] text-gray-400"
                    }`}
                  >
                    {t.resetFavs}
                  </button>
                )}
              </div>

              {/* 4. 表示言語 */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  {t.lang}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.langDesc}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleLangChange("ja")}
                    className={`p-3 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                      settings.lang === "ja"
                        ? "border-[#0060df] bg-[#0060df]/10 text-[#0060df] font-semibold"
                        : settings.theme === "light"
                        ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    日本語 (Japanese)
                  </button>

                  <button
                    onClick={() => handleLangChange("en")}
                    className={`p-3 rounded-xl border text-xs text-center transition-all cursor-pointer ${
                      settings.lang === "en"
                        ? "border-[#0060df] bg-[#0060df]/10 text-[#0060df] font-semibold"
                        : settings.theme === "light"
                        ? "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                        : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {/* 5. 検索エンジン設定 */}
              <div className="space-y-3 pt-2 border-t border-gray-700/30">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Search className="w-4 h-4 text-amber-400" />
                  {t.searchEngine}
                </label>
                <p className={`text-xs ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.searchEngineDesc}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(SEARCH_ENGINES) as SearchEngine[]).map((engKey) => {
                    const eng = SEARCH_ENGINES[engKey];
                    const isSelected = (settings.searchEngine || "google") === engKey;
                    return (
                      <button
                        key={engKey}
                        type="button"
                        onClick={() => handleSearchEngineChange(engKey)}
                        className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#0060df] bg-[#0060df]/15 text-[#0060df] font-bold shadow-sm"
                            : settings.theme === "light"
                            ? "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                            : "border-[#38383d] bg-[#2b2a33]/40 text-gray-300 hover:bg-[#2b2a33]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{eng.badge}</span>
                          <span>{eng.name}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#0060df]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. バイパスプロキシ設定 (Proxy Worker URL) */}
              <div className="space-y-3 pt-2 border-t border-gray-700/30">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Server className="w-4 h-4 text-cyan-400" />
                  {t.proxySetting}
                </label>
                <p className={`text-xs leading-relaxed ${settings.theme === "light" ? "text-gray-500" : "text-gray-400"}`}>
                  {t.proxyDesc}
                </p>
                <div className="space-y-2">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={settings.customProxyUrl || ""}
                      onChange={(e) => onChangeSettings({ ...settings, customProxyUrl: e.target.value })}
                      placeholder={t.proxyPlaceholder}
                      className={`w-full py-2.5 px-3 pl-9 pr-14 rounded-xl border text-xs transition-colors outline-none font-mono ${
                        settings.theme === "light"
                          ? "bg-gray-50 border-gray-200 text-gray-800 focus:border-[#0060df] focus:bg-white"
                          : "bg-[#2b2a33]/60 border-[#38383d] text-gray-100 focus:border-[#0060df] focus:bg-[#2b2a33]"
                      }`}
                    />
                    <Link className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
                    {settings.customProxyUrl && (
                      <button
                        onClick={() => onChangeSettings({ ...settings, customProxyUrl: "" })}
                        className="absolute right-2 px-2 py-1 text-[10px] bg-gray-600/50 hover:bg-gray-600 text-gray-200 rounded transition-colors cursor-pointer"
                        title="クリア"
                      >
                        クリア
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] px-1">
                    {settings.customProxyUrl && settings.customProxyUrl.trim() ? (
                      <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Workerプロキシ経由で接続中
                      </span>
                    ) : (
                      <span className="text-cyan-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-400" />
                        内蔵プロキシ (/api/proxy) 使用中
                      </span>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* フッター */}
            <div className={`p-4 border-t flex items-center justify-end ${
              settings.theme === "light" ? "border-gray-200" : "border-[#38383d]"
            }`}>
              <button
                onClick={onClose}
                className={`w-full py-2.5 px-4 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer text-center ${
                  isChrome ? "bg-[#1a73e8] hover:bg-[#1765cc]" : "bg-[#0060df] hover:bg-[#0051ba]"
                }`}
              >
                {t.close}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
