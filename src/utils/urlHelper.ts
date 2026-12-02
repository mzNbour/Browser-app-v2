import { SearchEngine } from "../types";

export interface SearchEngineInfo {
  id: SearchEngine;
  name: string;
  shortName: string;
  badge: string;
  badgeBg: string;
  placeholderJa: string;
  placeholderEn: string;
}

export const SEARCH_ENGINES: Record<SearchEngine, SearchEngineInfo> = {
  google: {
    id: "google",
    name: "Google",
    shortName: "Google",
    badge: "G",
    badgeBg: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    placeholderJa: "Google で検索、または URL を入力...",
    placeholderEn: "Search Google or enter URL...",
  },
  duckduckgo: {
    id: "duckduckgo",
    name: "DuckDuckGo",
    shortName: "DDG",
    badge: "🦆",
    badgeBg: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    placeholderJa: "DuckDuckGo で検索、または URL を入力...",
    placeholderEn: "Search DuckDuckGo or enter URL...",
  },
  bing: {
    id: "bing",
    name: "Microsoft Bing",
    shortName: "Bing",
    badge: "b",
    badgeBg: "bg-teal-500/20 text-teal-400 border-teal-500/30",
    placeholderJa: "Bing で検索、または URL を入力...",
    placeholderEn: "Search Bing or enter URL...",
  },
  yahoo: {
    id: "yahoo",
    name: "Yahoo! JAPAN",
    shortName: "Yahoo",
    badge: "Y!",
    badgeBg: "bg-red-500/20 text-red-400 border-red-500/30",
    placeholderJa: "Yahoo! JAPAN で検索、または URL を入力...",
    placeholderEn: "Search Yahoo! JAPAN or enter URL...",
  },
};

// よく使われるサイトのショートカット (URL補完)
export const COMMON_SITES: Record<string, string> = {
  youtube: "https://www.youtube.com",
  yt: "https://www.youtube.com",
  yahoo: "https://www.yahoo.co.jp",
  yahoojp: "https://www.yahoo.co.jp",
  google: "https://www.google.com/?hl=ja",
  twitter: "https://x.com",
  x: "https://x.com",
  github: "https://github.com",
  wikipedia: "https://ja.wikipedia.org",
  wiki: "https://ja.wikipedia.org",
  amazon: "https://www.amazon.co.jp",
  reddit: "https://www.reddit.com",
  instagram: "https://www.instagram.com",
  facebook: "https://www.facebook.com",
  tiktok: "https://www.tiktok.com",
  netflix: "https://www.netflix.com",
  twitch: "https://www.twitch.tv",
  discord: "https://discord.com",
  chatgpt: "https://chatgpt.com",
  bing: "https://www.bing.com",
  duckduckgo: "https://duckduckgo.com",
  ddg: "https://duckduckgo.com",
  nicovideo: "https://www.nicovideo.jp",
  nico: "https://www.nicovideo.jp",
};

/**
 * Google・DuckDuckGo・Bing等のリダイレクトURLから目的の正規URLを抽出する
 */
export function extractCleanUrl(urlStr: string): string {
  if (!urlStr) return "";
  const trimmed = urlStr.trim();

  try {
    // google.xxx/url?q=... or url=... のリダイレクトURLの検出
    if (
      trimmed.includes("google.") &&
      (trimmed.includes("/url?") || trimmed.includes("q=") || trimmed.includes("url="))
    ) {
      const fullUrl = trimmed.startsWith("http")
        ? trimmed
        : `https://www.google.com${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
      const urlObj = new URL(fullUrl);
      const q = urlObj.searchParams.get("q") || urlObj.searchParams.get("url");
      if (q && /^https?:\/\//i.test(q)) {
        return decodeURIComponent(q);
      }
    }

    // DuckDuckGoのリダイレクトURL (duckduckgo.com/l/?uddg=...) の検出
    if (trimmed.includes("duckduckgo.") && trimmed.includes("uddg=")) {
      const fullUrl = trimmed.startsWith("http")
        ? trimmed
        : `https://duckduckgo.com${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
      const urlObj = new URL(fullUrl);
      const uddg = urlObj.searchParams.get("uddg");
      if (uddg && /^https?:\/\//i.test(uddg)) {
        return decodeURIComponent(uddg);
      }
    }

    // BingのリダイレクトURL (bing.com/ck/a?...&u=a1...) の検出とBase64デコード
    if (trimmed.includes("bing.com") && trimmed.includes("/ck/a")) {
      const fullUrl = trimmed.startsWith("http")
        ? trimmed
        : `https://www.bing.com${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
      const urlObj = new URL(fullUrl);
      const u = urlObj.searchParams.get("u");
      if (u && u.startsWith("a1")) {
        let b64 = u.slice(2).replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4) b64 += "=";
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
          bytes[i] = bin.charCodeAt(i);
        }
        const decoded = new TextDecoder().decode(bytes);
        if (/^https?:\/\//i.test(decoded)) {
          return decoded;
        }
        if (decoded.startsWith("/")) {
          return `https://www.bing.com${decoded}`;
        }
      }
    }
  } catch (e) {
    // ignore
  }

  return trimmed;
}

/**
 * 検索キーワードから指定の検索エンジンに応じた検索URLを生成
 */
export function buildSearchUrl(
  query: string,
  engine: SearchEngine = "google",
  lang: string = "ja"
): string {
  const q = encodeURIComponent(query.trim());
  const hl = lang === "en" ? "en" : "ja";
  switch (engine) {
    case "google":
      return `https://www.google.com/search?q=${q}&hl=${hl}&ie=UTF-8&oe=UTF-8`;
    case "bing":
      return hl === "ja"
        ? `https://www.bing.com/search?q=${q}&mkt=ja-JP&setlang=ja&cc=JP`
        : `https://www.bing.com/search?q=${q}&mkt=en-US`;
    case "yahoo":
      return hl === "ja"
        ? `https://search.yahoo.co.jp/search?p=${q}&fl=1`
        : `https://search.yahoo.co.jp/search?p=${q}`;
    case "duckduckgo":
    default:
      // HTML版DuckDuckGoはJS制限やCORSに縛られず、iframe内でも確実に最速で検索結果を描画します
      return hl === "ja"
        ? `https://html.duckduckgo.com/html/?q=${q}&kl=jp-jp`
        : `https://html.duckduckgo.com/html/?q=${q}`;
  }
}

/**
 * URLからタブ表示用のタイトル（検索キーワード、サイト名等）を生成
 */
export function deriveTitleFromUrl(urlStr: string): string {
  if (!urlStr) return "新しいタブ";
  const cleaned = extractCleanUrl(urlStr);
  try {
    const u = new URL(cleaned.startsWith("http") ? cleaned : `https://${cleaned}`);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");

    // Google
    if (/^google\.[a-z.]+$/i.test(host)) {
      const q = (u.searchParams.get("q") || "").trim();
      if (q) return `${q} - Google 検索`;
      return "Google";
    }

    // Yahoo! JAPAN
    if (host === "search.yahoo.co.jp") {
      const p = (u.searchParams.get("p") || "").trim();
      if (p) return `${p} - Yahoo!検索`;
      return "Yahoo!検索";
    }
    if (host === "yahoo.co.jp") return "Yahoo! JAPAN";

    // Bing
    if (host === "bing.com") {
      const q = (u.searchParams.get("q") || "").trim();
      if (q) return `${q} - Bing`;
      return "Bing";
    }

    // DuckDuckGo
    if (host.includes("duckduckgo.com")) {
      const q = (u.searchParams.get("q") || "").trim();
      if (q) return `${q} - DuckDuckGo`;
      return "DuckDuckGo";
    }

    // YouTube
    if (host.includes("youtube.com") || host === "youtu.be" || host.includes("youtube-nocookie.com")) {
      if (u.pathname === "/results") {
        const sq = (u.searchParams.get("search_query") || u.searchParams.get("q") || "").trim();
        if (sq) return `${sq} - YouTube`;
      }
      return "YouTube";
    }

    return host || cleaned;
  } catch {
    return cleaned.replace(/^https?:\/\/(www\.)?/, "");
  }
}
