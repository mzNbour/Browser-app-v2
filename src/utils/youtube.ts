/**
 * YouTubeの各種URLから動画ID(11桁)を抽出します。
 */
export function extractYoutubeId(urlStr: string): string | null {
  if (!urlStr) return null;
  
  // 余計な空白のトリム
  let urlClean = urlStr.trim();

  // GoogleのリダイレクトURL等の場合は、パラメータから本当のURLを取り出す
  if (urlClean.includes("google.") && (urlClean.includes("/url?") || urlClean.includes("q=") || urlClean.includes("url="))) {
    try {
      const urlObj = new URL(urlClean.startsWith("http") ? urlClean : `https://${urlClean}`);
      const q = urlObj.searchParams.get("q") || urlObj.searchParams.get("url");
      if (q) {
        urlClean = decodeURIComponent(q);
      }
    } catch (e) {}
  }

  // 単純な11桁のIDが直接指定された場合
  if (/^[a-zA-Z0-9_-]{11}$/.test(urlClean)) {
    return urlClean;
  }

  try {
    // 1. youtu.be/VIDEO_ID
    if (urlClean.includes("youtu.be/")) {
      const parts = urlClean.split("youtu.be/");
      if (parts[1]) {
        const id = parts[1].split(/[?#&]/)[0];
        if (id.length === 11) return id;
      }
    }

    // 2. URLオブジェクトでのパース
    const urlObj = new URL(urlClean.startsWith("http") ? urlClean : `https://${urlClean}`);
    
    if (urlObj.hostname.includes("youtube.com") || urlObj.hostname.includes("youtube-nocookie.com")) {
      // standard watch url: youtube.com/watch?v=VIDEO_ID
      const v = urlObj.searchParams.get("v");
      if (v && v.length === 11) {
        return v;
      }

      const parts = urlObj.pathname.split("/");
      // shorts: youtube.com/shorts/VIDEO_ID
      if (parts[1] === "shorts" && parts[2] && parts[2].length === 11) {
        return parts[2];
      }
      // live: youtube.com/live/VIDEO_ID
      if (parts[1] === "live" && parts[2] && parts[2].length === 11) {
        return parts[2];
      }
      // embed: youtube.com/embed/VIDEO_ID
      if (parts[1] === "embed" && parts[2] && parts[2].length === 11) {
        return parts[2];
      }
      // v/VIDEO_ID or e/VIDEO_ID
      if ((parts[1] === "v" || parts[1] === "e") && parts[2] && parts[2].length === 11) {
        return parts[2];
      }
    }
  } catch (e) {
    // URLパースに失敗した場合の正規表現フォールバック
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = urlClean.match(regExp);
    if (match && match[1] && match[1].length === 11) {
      return match[1];
    }
  }

  return null;
}

/**
 * YouTubeの検索クエリをURLから抽出します。
 */
export function extractYoutubeSearchQuery(urlStr: string): string | null {
  if (!urlStr) return null;
  try {
    const urlClean = urlStr.trim();
    const urlObj = new URL(urlClean.startsWith("http") ? urlClean : `https://${urlClean}`);
    if (urlObj.hostname.includes("youtube.com") && urlObj.pathname === "/results") {
      return urlObj.searchParams.get("search_query") || urlObj.searchParams.get("q");
    }
  } catch (e) {
    // ignore
  }
  return null;
}

/**
 * URLがYouTube関連のもの（動画、検索、トップ等）であるかを判定します。
 */
export function isYoutubeUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  const lower = urlStr.toLowerCase().trim();
  return (
    lower.includes("youtube.com") ||
    lower.includes("youtu.be") ||
    lower.includes("youtube-nocookie.com") ||
    /^[a-zA-Z0-9_-]{11}$/.test(urlStr.trim())
  );
}

/**
 * URLがYouTubeショート動画(/shorts/...)であるかを判定します。
 */
export function isYoutubeShortsUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  try {
    const urlClean = urlStr.trim();
    const urlObj = new URL(urlClean.startsWith("http") ? urlClean : `https://${urlClean}`);
    if (urlObj.hostname.includes("youtube.com") || urlObj.hostname.includes("youtube-nocookie.com")) {
      return /^\/shorts\/[a-zA-Z0-9_-]{11}/.test(urlObj.pathname);
    }
  } catch {
    return /youtube\.com\/shorts\/[a-zA-Z0-9_-]{11}/i.test(urlStr);
  }
  return false;
}
