/**
 * Cloudflare Workers (worker.js) - Iframe Restriction Bypass Web Proxy + Modern Search Renderer
 */

const MODERN_CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const ANDROID_VR_UA =
  "com.google.android.apps.youtube.vr.oculus/1.57.29 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
  "Access-Control-Allow-Headers": "*, X-Aboard-Cookie, Authorization, Content-Type",
  "Access-Control-Expose-Headers": "*, X-Aboard-Set-Cookie",
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&middot;/g, "·")
    .replace(/&nbsp;/g, " ");
}

function sanitizeAllowedSnippetHtml(str) {
  const placeholders = [];
  const marked = String(str || "").replace(/<\/?(?:b|strong|em)>/gi, (tag) => {
    const idx = placeholders.length;
    placeholders.push(tag.toLowerCase());
    return `%%TAG_${idx}%%`;
  });
  const escaped = escapeHtml(decodeHtmlEntities(marked));
  return escaped.replace(/%%TAG_(\d+)%%/g, (_, idx) => placeholders[Number(idx)] || "");
}

function decodeBase64Utf8(b64) {
  let normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
  while (normalized.length % 4) normalized += "=";
  const bin = atob(normalized);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function getDomainName(urlStr) {
  try {
    return new URL(urlStr).hostname.replace(/^www\./, "");
  } catch {
    return urlStr;
  }
}

function stripTags(htmlStr) {
  return decodeHtmlEntities(String(htmlStr || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function shouldFilterChineseSites(query, hl) {
  if (hl === "en") return false;
  if (/site:[^\s]*\.(cn|tw|hk|mo)\b/i.test(query)) return false;
  return true;
}

function isChineseOrTaiwaneseText(text) {
  const clean = stripTags(text);
  if (!clean) return false;
  const hasHanzi = /[\u4E00-\u9FFF]/.test(clean);
  if (!hasHanzi) return false;
  const kanaMatches = clean.match(/[\u3040-\u309F\u30A0-\u30FF]/g);
  const kanaCount = kanaMatches ? kanaMatches.length : 0;
  if (kanaCount === 0) return true;
  const chineseSpecific = /[的了嗎們這為說個與將網頁免費線上什麼台灣中國简体繁體註冊登錄]/g;
  const cnMatches = clean.match(chineseSpecific);
  if (cnMatches && cnMatches.length >= 2 && kanaCount <= 2) return true;
  return false;
}

function isChineseOrTaiwaneseResult(urlStr, titleHtml, snippetHtml) {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.toLowerCase();
    if (/\.(cn|tw|hk|mo)$/i.test(host)) return true;
    if (/^(zh|zh-tw|zh-cn|zh-yue|zh-hant|zh-hans)\./i.test(host)) return true;
    if (
      /(^|\.)(baidu\.com|zhihu\.com|weibo\.com|sina\.com(\.cn)?|sohu\.com|163\.com|qq\.com|douban\.com|csdn\.net|cnblogs\.com|jianshu\.com|pixnet\.net|udn\.com|ettoday\.net|ltn\.com\.tw|chinatimes\.com|gamer\.com\.tw|mobile01\.com|dcard\.tw|sigure\.tw|cloud\.edu\.tw|moedict\.tw|bilibili\.com|iqiyi\.com|youku\.com|xiaohongshu\.com)$/i.test(
        host
      )
    ) {
      return true;
    }
    const pathAndQuery = (u.pathname + u.search).toLowerCase();
    if (/\/zh-(cn|tw|hk|hans|hant)(\/|$)/i.test(pathAndQuery) || /[?&](hl|lang|locale)=zh/i.test(pathAndQuery)) {
      return true;
    }
  } catch {
    // ignore
  }
  return isChineseOrTaiwaneseText(`${titleHtml} ${snippetHtml}`);
}

function extractJsonAfterMarker(html, markerRegex) {
  const match = html.match(markerRegex);
  if (!match || match.index === undefined) return null;
  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = startIdx; i < html.length; i++) {
    const ch = html[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(startIdx, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function searchYoutubeVideos(query, hl = "ja", continuation = "") {
  const gl = hl === "en" ? "US" : "JP";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    let data = null;
    if (continuation) {
      const resp = await fetch("https://www.youtube.com/youtubei/v1/search?prettyPrint=false", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": `${hl},en-US;q=0.8,en;q=0.6`,
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB",
              clientVersion: "2.20261130.09.00",
              hl,
              gl,
            },
          },
          continuation,
        }),
      });
      if (!resp.ok) return { videos: [], continuation: null };
      data = await resp.json();
    } else {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}`;
      const resp = await fetch(searchUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": `${hl},en-US;q=0.8,en;q=0.6`,
        },
      });
      const html = await resp.text();
      data = extractJsonAfterMarker(html, /var ytInitialData\s*=\s*\{/);
    }
    if (!data) return { videos: [], continuation: null };

    const videos = [];
    const shortsVideos = [];
    const seen = new Set();
    let nextToken = null;

    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (
        !nextToken &&
        node.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token &&
        typeof node.continuationItemRenderer.continuationEndpoint.continuationCommand.token === "string"
      ) {
        nextToken = node.continuationItemRenderer.continuationEndpoint.continuationCommand.token;
      }
      if (node.videoRenderer && node.videoRenderer.videoId) {
        const vr = node.videoRenderer;
        if (!seen.has(vr.videoId)) {
          seen.add(vr.videoId);
          const isShort =
            vr.navigationEndpoint?.commandMetadata?.webCommandMetadata?.webPageType === "WEB_PAGE_TYPE_SHORTS" ||
            Boolean(vr.navigationEndpoint?.reelWatchEndpoint) ||
            (Array.isArray(vr.thumbnailOverlays) &&
              vr.thumbnailOverlays.some((o) => o?.thumbnailOverlayTimeStatusRenderer?.style === "SHORTS"));
          const item = {
            id: vr.videoId,
            title: vr.title?.runs?.map((r) => r.text).join("") || vr.title?.simpleText || "",
            author:
              vr.ownerText?.runs?.map((r) => r.text).join("") ||
              vr.longBylineText?.runs?.map((r) => r.text).join("") ||
              "YouTube",
            duration: isShort ? "Shorts" : vr.lengthText?.simpleText || "LIVE",
            views: vr.shortViewCountText?.simpleText || "",
            published: vr.publishedTimeText?.simpleText || "",
            thumbnail: isShort
              ? `https://i.ytimg.com/vi/${vr.videoId}/oardefault.jpg`
              : `https://i.ytimg.com/vi/${vr.videoId}/mqdefault.jpg`,
            isShort,
          };
          if (isShort) shortsVideos.push(item);
          else videos.push(item);
        }
      }
      if (
        node.lockupViewModel &&
        node.lockupViewModel.contentId &&
        node.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_VIDEO"
      ) {
        const l = node.lockupViewModel;
        const vid = l.contentId;
        if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {
          seen.add(vid);
          const rows = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
          const author = rows[0]?.metadataParts?.[0]?.text?.content || "YouTube";
          const views = rows[1]?.metadataParts?.[0]?.text?.content || "";
          const published = rows[1]?.metadataParts?.[1]?.text?.content || "";
          const badgeText =
            l.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges?.[0]
              ?.thumbnailBadgeViewModel?.text || "";
          const tapCmd = l.rendererContext?.commandContext?.onTap?.innertubeCommand;
          const isShort =
            tapCmd?.commandMetadata?.webCommandMetadata?.webPageType === "WEB_PAGE_TYPE_SHORTS" ||
            Boolean(tapCmd?.reelWatchEndpoint) ||
            String(badgeText).toUpperCase() === "SHORTS";
          const item = {
            id: vid,
            title: l.metadata?.lockupMetadataViewModel?.title?.content || "",
            author,
            duration: isShort ? "Shorts" : badgeText || "動画",
            views,
            published,
            thumbnail: isShort
              ? l.contentImage?.thumbnailViewModel?.image?.sources?.[0]?.url ||
                `https://i.ytimg.com/vi/${vid}/oardefault.jpg`
              : `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,
            isShort,
          };
          if (isShort) shortsVideos.push(item);
          else videos.push(item);
        }
      }
      if (node.shortsLockupViewModel) {
        const s = node.shortsLockupViewModel;
        const vid =
          s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||
          (typeof s.entityId === "string" ? s.entityId.replace(/^shorts-shelf-item-/, "") : "");
        if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {
          seen.add(vid);
          const thumbUrl =
            s.thumbnailViewModel?.thumbnailViewModel?.image?.sources?.[0]?.url ||
            s.onTap?.innertubeCommand?.reelWatchEndpoint?.thumbnail?.thumbnails?.[0]?.url ||
            `https://i.ytimg.com/vi/${vid}/oardefault.jpg`;
          shortsVideos.push({
            id: vid,
            title: s.overlayMetadata?.primaryText?.content || s.accessibilityText || "YouTube Shorts",
            author: "YouTube Shorts",
            duration: "Shorts",
            views: s.overlayMetadata?.secondaryText?.content || "",
            published: "",
            thumbnail: thumbUrl,
            isShort: true,
          });
        }
      }
      if (Array.isArray(node)) {
        for (const item of node) walk(item);
      } else {
        for (const val of Object.values(node)) walk(val);
      }
    };

    walk(data);
    return { videos: [...videos, ...shortsVideos].slice(0, 36), continuation: nextToken };
  } catch {
    return { videos: [], continuation: null };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYoutubeVideoInfo(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const [resp, shortsHead] = await Promise.all([
      fetch(`https://www.youtube.com/watch?v=${id}&hl=ja&gl=JP`, {
        signal: controller.signal,
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": "ja,en-US;q=0.8,en;q=0.6",
        },
      }),
      fetch(`https://www.youtube.com/shorts/${id}`, {
        method: "HEAD",
        signal: controller.signal,
        redirect: "manual",
        headers: {
          "User-Agent": MODERN_CHROME_UA,
        },
      }).catch(() => null),
    ]);
    const isShort = Boolean(shortsHead && shortsHead.status === 200);
    const html = await resp.text();
    const playerResp = extractJsonAfterMarker(html, /var ytInitialPlayerResponse\s*=\s*\{/);
    const initialData = extractJsonAfterMarker(html, /var ytInitialData\s*=\s*\{/);

    const details = playerResp?.videoDetails || {};
    const playability = playerResp?.playabilityStatus || {};

    const relatedVideos = [];
    const seen = new Set([id]);

    if (initialData) {
      const walk = (node) => {
        if (!node || typeof node !== "object") return;
        if (node.compactVideoRenderer && node.compactVideoRenderer.videoId) {
          const c = node.compactVideoRenderer;
          if (!seen.has(c.videoId)) {
            seen.add(c.videoId);
            const cShort =
              c.navigationEndpoint?.commandMetadata?.webCommandMetadata?.webPageType === "WEB_PAGE_TYPE_SHORTS" ||
              Boolean(c.navigationEndpoint?.reelWatchEndpoint);
            relatedVideos.push({
              id: c.videoId,
              title: c.title?.simpleText || c.title?.runs?.map((r) => r.text).join("") || "",
              author: c.longBylineText?.runs?.[0]?.text || c.shortBylineText?.runs?.[0]?.text || "YouTube",
              duration: cShort ? "Shorts" : c.lengthText?.simpleText || "LIVE",
              views: c.shortViewCountText?.simpleText || "",
              published: c.publishedTimeText?.simpleText || "",
              thumbnail: cShort
                ? `https://i.ytimg.com/vi/${c.videoId}/oardefault.jpg`
                : `https://i.ytimg.com/vi/${c.videoId}/mqdefault.jpg`,
              isShort: cShort,
            });
          }
        }
        if (
          node.lockupViewModel &&
          node.lockupViewModel.contentId &&
          node.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_VIDEO"
        ) {
          const l = node.lockupViewModel;
          const vid = l.contentId;
          if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {
            seen.add(vid);
            const rows = l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
            const author = rows[0]?.metadataParts?.[0]?.text?.content || "YouTube";
            const views = rows[1]?.metadataParts?.[0]?.text?.content || "";
            const published = rows[1]?.metadataParts?.[1]?.text?.content || "";
            const badgeText =
              l.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges?.[0]
                ?.thumbnailBadgeViewModel?.text || "";
            const tapCmd = l.rendererContext?.commandContext?.onTap?.innertubeCommand;
            const lShort =
              tapCmd?.commandMetadata?.webCommandMetadata?.webPageType === "WEB_PAGE_TYPE_SHORTS" ||
              Boolean(tapCmd?.reelWatchEndpoint) ||
              String(badgeText).toUpperCase() === "SHORTS";
            relatedVideos.push({
              id: vid,
              title: l.metadata?.lockupMetadataViewModel?.title?.content || "",
              author,
              duration: lShort ? "Shorts" : badgeText || "動画",
              views,
              published,
              thumbnail: lShort
                ? l.contentImage?.thumbnailViewModel?.image?.sources?.[0]?.url ||
                  `https://i.ytimg.com/vi/${vid}/oardefault.jpg`
                : `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`,
              isShort: lShort,
            });
          }
        }
        if (node.shortsLockupViewModel) {
          const s = node.shortsLockupViewModel;
          const vid =
            s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||
            (typeof s.entityId === "string" ? s.entityId.replace(/^shorts-shelf-item-/, "") : "");
          if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seen.has(vid)) {
            seen.add(vid);
            const thumbUrl =
              s.thumbnailViewModel?.thumbnailViewModel?.image?.sources?.[0]?.url ||
              s.onTap?.innertubeCommand?.reelWatchEndpoint?.thumbnail?.thumbnails?.[0]?.url ||
              `https://i.ytimg.com/vi/${vid}/oardefault.jpg`;
            relatedVideos.push({
              id: vid,
              title: s.overlayMetadata?.primaryText?.content || s.accessibilityText || "YouTube Shorts",
              author: "YouTube Shorts",
              duration: "Shorts",
              views: s.overlayMetadata?.secondaryText?.content || "",
              published: "",
              thumbnail: thumbUrl,
              isShort: true,
            });
          }
        }
        if (Array.isArray(node)) {
          for (const item of node) walk(item);
        } else {
          for (const val of Object.values(node)) walk(val);
        }
      };
      walk(initialData);
    }

    return {
      id,
      title: details.title || "",
      author: details.author || "",
      views: details.viewCount || "",
      isLive: Boolean(details.isLiveContent),
      isShort,
      description: details.shortDescription || "",
      playabilityStatus: playability.status || "OK",
      reason: playability.reason || "",
      relatedVideos: relatedVideos.slice(0, 16),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYoutubeStreams(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const resp = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": ANDROID_VR_UA,
        "Accept-Language": "ja,en-US;q=0.8,en;q=0.6",
      },
      body: JSON.stringify({
        videoId: id,
        context: {
          client: {
            clientName: "ANDROID_VR",
            clientVersion: "1.57.29",
            androidSdkVersion: 32,
            hl: "ja",
            gl: "JP",
          },
        },
        contentCheckOk: true,
        racyCheckOk: true,
      }),
    });
    const data = await resp.json();
    const streamingData = data?.streamingData;
    let status = data?.playabilityStatus?.status || "UNAVAILABLE";
    let reason = data?.playabilityStatus?.reason || "";

    const extractProgressive = (sd) => {
      if (!sd || !Array.isArray(sd.formats)) return [];
      return sd.formats
        .filter((f) => f && typeof f.url === "string" && String(f.mimeType || "").includes("video/mp4"))
        .map((f) => ({
          itag: Number(f.itag || 0),
          quality: String(f.qualityLabel || (f.height ? `${f.height}p` : "MP4")),
          width: typeof f.width === "number" ? f.width : undefined,
          height: typeof f.height === "number" ? f.height : undefined,
          mimeType: String(f.mimeType || "video/mp4").split(";")[0],
          url: String(f.url),
        }))
        .sort((a, b) => (b.height || 0) - (a.height || 0));
    };

    let progressive = extractProgressive(streamingData);
    let hlsManifestUrl = typeof streamingData?.hlsManifestUrl === "string" ? streamingData.hlsManifestUrl : null;

    if (progressive.length === 0 && !hlsManifestUrl) {
      const watchResp = await fetch(`https://www.youtube.com/watch?v=${id}&hl=ja&gl=JP`, {
        signal: controller.signal,
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": "ja,en-US;q=0.8,en;q=0.6",
        },
      });
      const html = await watchResp.text();
      const playerResp = extractJsonAfterMarker(html, /var ytInitialPlayerResponse\s*=\s*\{/);
      if (playerResp?.streamingData) {
        progressive = extractProgressive(playerResp.streamingData);
        hlsManifestUrl =
          typeof playerResp.streamingData.hlsManifestUrl === "string"
            ? playerResp.streamingData.hlsManifestUrl
            : null;
        if (progressive.length > 0 || hlsManifestUrl) {
          status = playerResp?.playabilityStatus?.status || "OK";
          reason = playerResp?.playabilityStatus?.reason || "";
        }
      }
    }

    return {
      ok: progressive.length > 0 || Boolean(hlsManifestUrl),
      id,
      status,
      reason,
      progressive,
      hlsManifestUrl,
    };
  } catch {
    return {
      ok: false,
      id,
      status: "ERROR",
      reason: "Failed to fetch ad-free stream",
      progressive: [],
      hlsManifestUrl: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYahooWebResults(query, start, hl) {
  try {
    const b = Math.max(1, start + 1);
    const localeParams = hl === "en" ? "" : "&fl=1";
    const resp = await fetch(
      `https://search.yahoo.co.jp/search?p=${encodeURIComponent(query)}&ei=UTF-8${localeParams}&b=${b}`,
      {
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": hl === "en" ? "en-US,en;q=0.9" : "ja-JP,ja;q=0.9,en;q=0.3",
        },
      }
    );
    const html = await resp.text();
    const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!nextMatch) return { results: [], related: [], elapsed: "0.24" };

    const json = JSON.parse(nextMatch[1]);
    const pd = json?.props?.pageProps?.initialProps?.pageData || {};
    const algos = Array.isArray(pd.algos) ? pd.algos : [];
    const filterCn = shouldFilterChineseSites(query, hl);

    const results = algos
      .filter((a) => a && a.url && a.title)
      .filter((a) => !filterCn || !isChineseOrTaiwaneseResult(a.url, a.title, a.description || ""))
      .map((a) => {
        const sitelinks = [];
        if (Array.isArray(a.megaSiteSubLinks)) {
          for (const sl of a.megaSiteSubLinks.slice(0, 4)) {
            if (sl?.title && sl?.url) {
              sitelinks.push({ title: decodeHtmlEntities(sl.title), url: sl.url });
            }
          }
        }
        const rawBreadcrumbs = Array.isArray(a.visibleUrlLineBreadcrumbs)
          ? a.visibleUrlLineBreadcrumbs.map((x) => decodeHtmlEntities(String(x))).join(" › ")
          : a.citeString || getDomainName(a.url);
        return {
          titleHtml: sanitizeAllowedSnippetHtml(a.title),
          url: a.url,
          displayUrl: rawBreadcrumbs || getDomainName(a.url),
          siteName: decodeHtmlEntities(a.siteName || getDomainName(a.url)),
          favicon:
            a.faviconImageData ||
            `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(getDomainName(a.url))}`,
          snippetHtml: sanitizeAllowedSnippetHtml(a.description || ""),
          sitelinks,
        };
      });

    const related = [];
    const rs = pd.unit?.northOrSouth?.rs;
    if (Array.isArray(rs)) {
      for (const r of rs.slice(0, 8)) {
        if (r?.text && (!filterCn || !isChineseOrTaiwaneseText(r.text))) {
          related.push(r.text);
        }
      }
    }

    return { results, related, elapsed: pd.pager?.olat || "0.28" };
  } catch {
    return { results: [], related: [], elapsed: "0.31" };
  }
}

async function fetchBingWebFallback(query, start, hl) {
  try {
    const first = Math.max(1, start + 1);
    const mkt = hl === "en" ? "en-US" : "ja-JP";
    const localeQ = hl === "en" ? "&setlang=en&cc=US" : "&setlang=ja&cc=JP";
    const resp = await fetch(
      `https://www.bing.com/search?q=${encodeURIComponent(query)}&first=${first}&mkt=${mkt}${localeQ}`,
      {
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": hl === "en" ? "en-US,en;q=0.9" : "ja-JP,ja;q=0.9",
          Cookie: hl === "en" ? "SRCHHPGUSR=SRCHLANG=en&CC=US" : "SRCHHPGUSR=SRCHLANG=ja&CC=JP",
        },
      }
    );
    const html = await resp.text();
    const filterCn = shouldFilterChineseSites(query, hl);
    const results = [];
    const blocks = html.split(/<li class="b_algo"/i).slice(1, 14);
    for (const block of blocks) {
      const linkMatch = block.match(/<h2[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!linkMatch) continue;
      let href = decodeHtmlEntities(linkMatch[1]);
      if (href.includes("/ck/a") && href.includes("u=a1")) {
        try {
          const uParam = new URL(href, "https://www.bing.com").searchParams.get("u");
          if (uParam && uParam.startsWith("a1")) {
            const decoded = decodeBase64Utf8(uParam.slice(2));
            if (/^https?:\/\//i.test(decoded)) href = decoded;
          }
        } catch {}
      }
      if (!/^https?:\/\//i.test(href)) continue;
      const rawTitle = linkMatch[2].replace(/<[^>]+>/g, "");
      const capMatch = block.match(/<div class="b_caption"[^>]*>([\s\S]*?)<\/li>/i);
      const pMatch = (capMatch ? capMatch[1] : block).match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      const snippet = pMatch ? pMatch[1].replace(/<(?!\/?(?:b|strong|em)\b)[^>]+>/gi, "") : "";
      if (filterCn && isChineseOrTaiwaneseResult(href, rawTitle, snippet)) continue;
      const domain = getDomainName(href);
      results.push({
        titleHtml: escapeHtml(decodeHtmlEntities(rawTitle)),
        url: href,
        displayUrl: href.replace(/^https?:\/\//, "").slice(0, 70),
        siteName: domain,
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(domain)}`,
        snippetHtml: sanitizeAllowedSnippetHtml(snippet),
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function fetchDuckDuckGoFallback(query, hl) {
  try {
    const kl = hl === "en" ? "us-en" : "jp-jp";
    const resp = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}&kl=${kl}`, {
      headers: {
        "User-Agent": MODERN_CHROME_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": hl === "en" ? "en-US,en;q=0.9" : "ja-JP,ja;q=0.9",
      },
    });
    if (resp.status !== 200) return [];
    const html = await resp.text();
    const filterCn = shouldFilterChineseSites(query, hl);
    const results = [];
    const blocks = html.split(/class="result results_links/i).slice(1, 14);
    for (const block of blocks) {
      if (block.includes("result--ad")) continue;
      const aMatch = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!aMatch) continue;
      let href = decodeHtmlEntities(aMatch[1]);
      if (href.startsWith("//")) href = "https:" + href;
      try {
        const u = new URL(href);
        const uddg = u.searchParams.get("uddg");
        if (uddg && /^https?:\/\//i.test(uddg)) href = uddg;
      } catch {}
      if (!/^https?:\/\//i.test(href) || href.includes("duckduckgo.com/y.js")) continue;
      const rawTitle = aMatch[2].replace(/<[^>]+>/g, "");
      const snipMatch = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i);
      const snippet = snipMatch ? snipMatch[1].replace(/<(?!\/?(?:b|strong|em)\b)[^>]+>/gi, "") : "";
      if (filterCn && isChineseOrTaiwaneseResult(href, rawTitle, snippet)) continue;
      const domain = getDomainName(href);
      results.push({
        titleHtml: escapeHtml(decodeHtmlEntities(rawTitle)),
        url: href,
        displayUrl: href.replace(/^https?:\/\//, "").slice(0, 70),
        siteName: domain,
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(domain)}`,
        snippetHtml: sanitizeAllowedSnippetHtml(snippet),
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function fetchYahooImages(query, start, hl) {
  try {
    const b = Math.max(1, start + 1);
    const resp = await fetch(
      `https://search.yahoo.co.jp/image/search?p=${encodeURIComponent(query)}&ei=UTF-8&b=${b}`,
      {
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": hl === "en" ? "en-US,en;q=0.9" : "ja-JP,ja;q=0.9,en;q=0.3",
        },
      }
    );
    const html = await resp.text();
    const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!nextMatch) return [];

    const json = JSON.parse(nextMatch[1]);
    const algos = json?.props?.initialProps?.pageProps?.algos;
    if (!Array.isArray(algos)) return [];

    const filterCn = shouldFilterChineseSites(query, hl);
    const items = [];
    const seen = new Set();

    for (const a of algos) {
      const turl = a?.thumbnail?.url || a?.imageSrc || a?.main?.url || "";
      const murl = a?.original?.url || a?.main?.url || a?.imageSrc || turl;
      const purl = a?.refererUrl || a?.shareUrl || murl;
      const title = decodeHtmlEntities(a?.title || query);
      if (!turl || !purl || seen.has(turl)) continue;
      if (filterCn && isChineseOrTaiwaneseResult(purl, title, "")) continue;
      seen.add(turl);
      items.push({
        murl,
        turl,
        purl,
        title,
        domain: a?.refererDomain || getDomainName(purl),
      });
    }
    return items.slice(0, 36);
  } catch {
    return [];
  }
}

async function fetchImageBatch(query, start, hl) {
  const [p1, p2] = await Promise.all([
    fetchYahooImages(query, start, hl),
    fetchYahooImages(query, start + 20, hl),
  ]);
  const combined = [];
  const seen = new Set();
  for (const item of [...p1, ...p2]) {
    const key = item.turl || item.murl;
    if (key && !seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }
  if (combined.length === 0) {
    return await fetchBingImages(query, start, hl);
  }
  return combined;
}

async function fetchBingImages(query, start, hl) {
  try {
    const first = Math.max(1, start + 1);
    const mkt = hl === "en" ? "en-US" : "ja-JP";
    const localeQ = hl === "en" ? "&setlang=en&cc=US" : "&setlang=ja&cc=JP";
    const resp = await fetch(
      `https://www.bing.com/images/async?q=${encodeURIComponent(query)}&first=${first}&count=40&mkt=${mkt}${localeQ}`,
      {
        headers: {
          "User-Agent": MODERN_CHROME_UA,
          "Accept-Language": hl === "en" ? "en-US,en;q=0.9" : "ja-JP,ja;q=0.9",
          Cookie: hl === "en" ? "SRCHHPGUSR=SRCHLANG=en&CC=US" : "SRCHHPGUSR=SRCHLANG=ja&CC=JP",
        },
      }
    );
    const html = await resp.text();
    const filterCn = shouldFilterChineseSites(query, hl);
    const items = [];
    const seen = new Set();
    const matches = html.matchAll(/m="([^"]*murl[^"]*)"/g);
    for (const m of matches) {
      try {
        const json = JSON.parse(decodeHtmlEntities(m[1]));
        if (json.murl && json.purl && !seen.has(json.murl)) {
          const title = json.t || query;
          if (filterCn && isChineseOrTaiwaneseResult(json.purl, title, "")) continue;
          seen.add(json.murl);
          items.push({
            murl: json.murl,
            turl: json.turl || json.murl,
            purl: json.purl,
            title,
            domain: getDomainName(json.purl),
          });
        }
      } catch {}
    }
    return items.slice(0, 36);
  } catch {
    return [];
  }
}

async function fetchGoogleNewsRss(query, hl) {
  try {
    const gl = hl === "en" ? "US" : "JP";
    const ceid = hl === "en" ? "US:en" : "JP:ja";
    const resp = await fetch(
      `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`,
      { headers: { "User-Agent": MODERN_CHROME_UA } }
    );
    const xml = await resp.text();
    const items = [];
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
    for (const m of itemMatches) {
      const block = m[1];
      const title = decodeHtmlEntities((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const link = decodeHtmlEntities((block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "");
      const pubDate = decodeHtmlEntities((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || "");
      const source = decodeHtmlEntities((block.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || "Google News");
      if (title && link) {
        items.push({ title, url: link, source, pubDate });
      }
      if (items.length >= 20) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchWikipediaSummary(query, hl) {
  try {
    const lang = hl === "en" ? "en" : "ja";
    const cleanQ = query.trim().split(/\s+/).slice(0, 3).join(" ");
    const resp = await fetch(
      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanQ)}`,
      { headers: { "User-Agent": "FoxTabBrowser/1.0" } }
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data?.extract || data.type === "disambiguation") return null;
    return {
      title: data.title,
      description: data.description || "",
      extract: data.extract,
      thumbnail: data.thumbnail?.source,
      url: data.content_urls?.desktop?.page || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
    };
  } catch {
    return null;
  }
}

async function fetchWikipediaSearchFallback(query, hl) {
  try {
    const lang = hl === "en" ? "en" : "ja";
    const resp = await fetch(
      `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=6&format=json`,
      { headers: { "User-Agent": "FoxTabBrowser/1.0" } }
    );
    if (!resp.ok) return [];
    const data = await resp.json();
    const list = data?.query?.search || [];
    return list.map((item) => {
      const pageUrl = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(String(item.title || "").replace(/ /g, "_"))}`;
      return {
        titleHtml: escapeHtml(`${item.title} - Wikipedia`),
        url: pageUrl,
        displayUrl: `${lang}.wikipedia.org › wiki › ${item.title}`,
        siteName: "Wikipedia",
        favicon: `https://www.google.com/s2/favicons?sz=32&domain=${lang}.wikipedia.org`,
        snippetHtml: sanitizeAllowedSnippetHtml(item.snippet || ""),
      };
    });
  } catch {
    return [];
  }
}

const GOOGLE_WORDMARK_SVG = `<svg height="30" viewBox="0 0 92 30" width="92" xmlns="http://www.w3.org/2000/svg" aria-label="Google">
  <path d="M11.7 13.7v3.4h8.1c-.2 1.9-.9 3.3-1.8 4.2-1.2 1.2-3 2.5-6.3 2.5-5.1 0-9.1-4.1-9.1-9.2s4-9.2 9.1-9.2c2.7 0 4.7 1.1 6.2 2.4l2.4-2.4C18.2 3.4 15.4 2 11.7 2 5.2 2 0 7.2 0 13.8s5.2 11.8 11.7 11.8c3.4 0 6-1.1 8-3.2 2.1-2.1 2.8-5 2.8-7.4 0-.7-.1-1.3-.2-1.9H11.7z" fill="#4285F4"/>
  <path d="M31.6 9.8c-4.3 0-7.8 3.3-7.8 7.8s3.5 7.8 7.8 7.8 7.8-3.3 7.8-7.8-3.5-7.8-7.8-7.8zm0 12.5c-2.4 0-4.4-2-4.4-4.7s2-4.7 4.4-4.7 4.4 2 4.4 4.7-2 4.7-4.4 4.7z" fill="#EA4335"/>
  <path d="M48.7 9.8c-4.3 0-7.8 3.3-7.8 7.8s3.5 7.8 7.8 7.8 7.8-3.3 7.8-7.8-3.5-7.8-7.8-7.8zm0 12.5c-2.4 0-4.4-2-4.4-4.7s2-4.7 4.4-4.7 4.4 2 4.4 4.7-2 4.7-4.4 4.7z" fill="#FBBC05"/>
  <path d="M69.9 10.3h-3.2v1.3h-.1c-.8-.9-2.2-1.7-4-1.7-3.8 0-7.2 3.3-7.2 7.8s3.4 7.8 7.2 7.8c1.8 0 3.2-.8 4-1.7h.1v1.1c0 3-1.6 4.6-4.1 4.6-2.1 0-3.4-1.5-3.9-2.7l-3 1.2c.9 2.1 3.1 4.6 6.9 4.6 4 0 7.4-2.4 7.4-8.1V10.3h-.1zm-6.9 12c-2.4 0-4.3-2-4.3-4.6s1.9-4.7 4.3-4.7 4.1 2 4.1 4.7-1.8 4.6-4.1 4.6z" fill="#4285F4"/>
  <path d="M75.8 2.8h-3.4v22.2h3.4V2.8z" fill="#34A853"/>
  <path d="M84.6 22.3c-1.7 0-3-.8-3.8-2.3l10.4-4.3-.4-.9c-.6-1.7-2.6-4.9-6.6-4.9-4 0-7.3 3.1-7.3 7.8 0 4.4 3.3 7.8 7.7 7.8 3.6 0 5.6-2.2 6.5-3.4l-2.6-1.8c-.9 1.3-2 2-3.9 2zm-.3-9.5c1.4 0 2.6.7 3 1.7l-7.1 3c-.1-2.9 2.3-4.7 4.1-4.7z" fill="#EA4335"/>
</svg>`;

function renderGoogleHomeHtml(targetUrl, workerOrigin) {
  const hl = targetUrl.searchParams.get("hl") || "ja";
  const origin = targetUrl.origin;
  const suggestEndpoint = `${workerOrigin}/google-suggest`;
  return `<!DOCTYPE html>
<html lang="${escapeHtml(hl)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Google</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      color: #202124;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", Arial, sans-serif;
      padding: 24px;
    }
    .g-home-logo { margin-bottom: 28px; transform: scale(2.2); transform-origin: center; }
    .g-home-wrap { position: relative; width: 100%; max-width: 584px; margin-top: 12px; }
    .g-home-form {
      display: flex;
      align-items: center;
      height: 48px;
      border: 1px solid #dfe1e5;
      border-radius: 24px;
      padding: 0 16px;
      background: #fff;
      box-shadow: 0 1px 6px rgba(32, 33, 36, 0.08);
    }
    .g-home-form:hover, .g-home-form:focus-within {
      box-shadow: 0 2px 10px rgba(32, 33, 36, 0.16);
      border-color: transparent;
    }
    .g-home-input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 16px;
      color: #202124;
      margin-left: 10px;
      min-width: 0;
    }
    .g-home-actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 24px;
    }
    .g-home-btn {
      background: #f8f9fa;
      border: 1px solid #f8f9fa;
      border-radius: 4px;
      color: #3c4043;
      font-size: 14px;
      padding: 9px 18px;
      cursor: pointer;
    }
    .g-home-btn:hover { border-color: #dadce0; box-shadow: 0 1px 1px rgba(0,0,0,0.1); }
    .g-home-btn-ai {
      background: #e8f0fe;
      border-color: #d2e3fc;
      color: #1967d2;
      font-weight: 500;
    }
    .g-home-btn-ai:hover {
      background: #d2e3fc;
      border-color: #aecbfa;
    }
    .g-suggest-box {
      display: none;
      position: absolute;
      top: 52px;
      left: 0;
      right: 0;
      background: #fff;
      border: 1px solid #dfe1e5;
      border-radius: 18px;
      box-shadow: 0 6px 18px rgba(32, 33, 36, 0.18);
      padding: 8px 0;
      z-index: 60;
    }
    .g-suggest-item { padding: 9px 18px; font-size: 14px; cursor: pointer; }
    .g-suggest-item:hover { background: #f1f3f4; }
  </style>
</head>
<body>
  <div class="g-home-logo">${GOOGLE_WORDMARK_SVG}</div>
  <div class="g-home-wrap">
    <form action="${escapeHtml(`${origin}/search`)}" method="GET" class="g-home-form" id="g-home-form">
      <input type="hidden" name="hl" value="${escapeHtml(hl)}" />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa0a6" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="text" name="q" id="g-home-input" class="g-home-input" autocomplete="off" autofocus placeholder="${hl === "en" ? "Search Google..." : "Google で検索..."}" />
    </form>
    <div class="g-suggest-box" id="g-suggest-box"></div>
    <div class="g-home-actions">
      <button type="submit" form="g-home-form" class="g-home-btn">${hl === "en" ? "Google Search" : "Google 検索"}</button>
      <button type="button" id="g-home-aim-btn" class="g-home-btn g-home-btn-ai">${hl === "en" ? "✨ AI Mode" : "✨ AI モード"}</button>
    </div>
  </div>
  <script>
    (function() {
      var realParentRef = window.parent;
      var input = document.getElementById("g-home-input");
      var suggestBox = document.getElementById("g-suggest-box");
      var aimBtn = document.getElementById("g-home-aim-btn");
      var origin = ${JSON.stringify(origin)};
      var hl = ${JSON.stringify(hl)};
      var suggestEndpoint = ${JSON.stringify(suggestEndpoint)};
      var debounceTimer = null;
      if (aimBtn && input) {
        aimBtn.addEventListener("click", function() {
          var val = input.value.trim();
          if (!val) {
            input.focus();
            return;
          }
          var url = origin + "/search?q=" + encodeURIComponent(val) + "&hl=" + encodeURIComponent(hl) + "&udm=50";
          realParentRef.postMessage({ type: "IFRAME_NAVIGATE", url: url }, "*");
        });
      }
      if (input && suggestBox) {
        input.addEventListener("input", function() {
          var val = input.value.trim();
          if (debounceTimer) clearTimeout(debounceTimer);
          if (!val) { suggestBox.style.display = "none"; return; }
          debounceTimer = setTimeout(function() {
            fetch(suggestEndpoint + "?q=" + encodeURIComponent(val) + "&hl=" + encodeURIComponent(hl))
              .then(function(r) { return r.json(); })
              .then(function(list) {
                if (!Array.isArray(list) || list.length === 0) { suggestBox.style.display = "none"; return; }
                suggestBox.innerHTML = "";
                list.forEach(function(item) {
                  var div = document.createElement("div");
                  div.className = "g-suggest-item";
                  div.textContent = item;
                  div.addEventListener("mousedown", function(ev) {
                    ev.preventDefault();
                    var url = origin + "/search?q=" + encodeURIComponent(item) + "&hl=" + encodeURIComponent(hl);
                    realParentRef.postMessage({ type: "IFRAME_NAVIGATE", url: url }, "*");
                  });
                  suggestBox.appendChild(div);
                });
                suggestBox.style.display = "block";
              })
              .catch(function() {});
          }, 180);
        });
        input.addEventListener("blur", function() {
          setTimeout(function() { suggestBox.style.display = "none"; }, 150);
        });
      }
    })();
  </script>
</body>
</html>`;
}

async function renderModernGoogleSearchHtml(targetUrl, workerOrigin) {
  const q = (targetUrl.searchParams.get("q") || "").trim();
  const hl = targetUrl.searchParams.get("hl") || "ja";
  const start = Math.max(0, parseInt(targetUrl.searchParams.get("start") || "0", 10) || 0);
  const rawTbm = targetUrl.searchParams.get("tbm") || "";
  const rawUdm = targetUrl.searchParams.get("udm") || "";
  const mode =
    rawTbm === "aim" || rawUdm === "50"
      ? "aim"
      : rawTbm === "isch" || rawUdm === "2"
      ? "isch"
      : rawTbm === "vid" || rawUdm === "7"
      ? "vid"
      : rawTbm === "nws" || rawUdm === "12"
      ? "nws"
      : "all";

  const origin = targetUrl.origin;
  const suggestEndpoint = `${workerOrigin}/google-suggest`;
  const aiEndpoint = `${workerOrigin}/ai-mode`;
  const moreEndpoint = `${workerOrigin}/google-more`;

  let webResults = [];
  let related = [];
  let elapsed = "0.26";
  let wiki = null;
  let imageResults = [];
  let videoResults = [];
  let videoContinuation = null;
  let newsResults = [];

  if (mode === "aim") {
    // AI Mode fetches dynamically from /ai-mode on the client side
  } else if (mode === "isch") {
    imageResults = await fetchImageBatch(q, start, hl);
  } else if (mode === "vid") {
    const vidData = await searchYoutubeVideos(q, hl);
    videoResults = vidData.videos;
    videoContinuation = vidData.continuation;
  } else if (mode === "nws") {
    newsResults = await fetchGoogleNewsRss(q, hl);
  } else {
    const [yahooData, wikiData] = await Promise.all([
      fetchYahooWebResults(q, start, hl),
      start === 0 ? fetchWikipediaSummary(q, hl) : Promise.resolve(null),
    ]);
    webResults = [...yahooData.results];
    related = yahooData.related;
    elapsed = yahooData.elapsed;
    wiki = wikiData;

    if (webResults.length < 3) {
      const [bingFallback, ddgFallback] = await Promise.all([
        fetchBingWebFallback(q, start, hl),
        fetchDuckDuckGoFallback(q, hl),
      ]);
      const existing = new Set(webResults.map((r) => r.url));
      for (const item of [...bingFallback, ...ddgFallback]) {
        if (!existing.has(item.url)) {
          webResults.push(item);
          existing.add(item.url);
        }
      }
      if (webResults.length === 0) {
        webResults = await fetchWikipediaSearchFallback(q, hl);
      }
    }
  }

  const makeTabUrl = (tabMode) => {
    const u = new URL(`${origin}/search`);
    u.searchParams.set("q", q);
    u.searchParams.set("hl", hl);
    if (tabMode === "aim") {
      u.searchParams.set("udm", "50");
    } else if (tabMode !== "all") {
      u.searchParams.set("tbm", tabMode);
    }
    return u.toString();
  };

  const makePageUrl = (pageIdx) => {
    const u = new URL(`${origin}/search`);
    u.searchParams.set("q", q);
    u.searchParams.set("hl", hl);
    if (mode !== "all") u.searchParams.set("tbm", mode);
    if (pageIdx > 0) u.searchParams.set("start", String(pageIdx * 10));
    return u.toString();
  };

  const currentPage = Math.floor(start / 10);

  const webResultsHtml = webResults.length
    ? webResults
        .map(
          (r) => `
      <article class="g-result">
        <div class="g-cite-row">
          <span class="g-fav-wrap">
            <img src="${escapeHtml(r.favicon)}" alt="" class="g-fav" onerror="this.style.display='none'" />
          </span>
          <div class="g-cite-text">
            <div class="g-site-name">${escapeHtml(r.siteName)}</div>
            <div class="g-url-line">${escapeHtml(r.displayUrl)}</div>
          </div>
        </div>
        <h3 class="g-title-h3">
          <a href="${escapeHtml(r.url)}" class="g-title-link">${r.titleHtml}</a>
        </h3>
        <div class="g-snippet">${r.snippetHtml}</div>
        ${
          r.sitelinks && r.sitelinks.length > 0
            ? `<div class="g-sitelinks">${r.sitelinks
                .map((s) => `<a href="${escapeHtml(s.url)}" class="g-sitelink">${escapeHtml(s.title)}</a>`)
                .join("")}</div>`
            : ""
        }
      </article>`
        )
        .join("")
    : `<div class="g-empty">「<b>${escapeHtml(q)}</b>」に一致する検索結果が見つかりませんでした。別のキーワードをお試しください。</div>`;

  const imagesHtml = imageResults.length
    ? `<div class="g-img-layout" id="g-img-layout">
        <div class="g-img-col">
          <div class="g-img-grid" id="g-img-grid">${imageResults
            .map(
              (img) => `
            <button type="button" class="g-img-card" title="${escapeHtml(img.title)}" data-purl="${escapeHtml(img.purl)}" data-murl="${escapeHtml(img.murl)}" data-turl="${escapeHtml(img.turl)}" data-title="${escapeHtml(img.title)}" data-domain="${escapeHtml(img.domain)}">
              <div class="g-img-thumb-box">
                <img src="${escapeHtml(img.turl)}" alt="${escapeHtml(img.title)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(img.murl)}'" />
              </div>
              <div class="g-img-meta">
                <div class="g-img-domain">${escapeHtml(img.domain)}</div>
                <div class="g-img-title">${escapeHtml(img.title)}</div>
              </div>
            </button>`
            )
            .join("")}</div>
          <div class="g-load-more-wrap">
            <button type="button" id="g-load-more-btn" class="g-load-more-btn">もっと表示</button>
          </div>
        </div>
        <aside class="g-img-preview" id="g-img-preview" aria-hidden="true">
          <div class="g-prev-header">
            <a href="#" id="g-prev-site-link" class="g-prev-site">
              <img id="g-prev-fav" src="" alt="" class="g-prev-fav" onerror="this.style.display='none'" />
              <span id="g-prev-domain" class="g-prev-domain"></span>
            </a>
            <div class="g-prev-controls">
              <button type="button" id="g-prev-prev" class="g-prev-icon-btn" title="前の画像">&#8249;</button>
              <button type="button" id="g-prev-next" class="g-prev-icon-btn" title="次の画像">&#8250;</button>
              <button type="button" id="g-prev-close" class="g-prev-icon-btn" title="閉じる">&times;</button>
            </div>
          </div>
          <a href="#" id="g-prev-img-link" class="g-prev-stage" title="押すとこのページを開きます">
            <img id="g-prev-img" src="" alt="" />
          </a>
          <div class="g-prev-footer">
            <div class="g-prev-title-row">
              <a href="#" id="g-prev-title" class="g-prev-title"></a>
              <a href="#" id="g-prev-visit" class="g-prev-visit-btn">移動 &rsaquo;</a>
            </div>
            <div class="g-prev-hint">画像または「移動」を押すとページを開きます</div>
          </div>
        </aside>
      </div>`
    : `<div class="g-empty">画像が見つかりませんでした。</div>`;

  const videosHtml = videoResults.length
    ? `<div class="g-vid-list" id="g-vid-list">${videoResults
        .map((v) => {
          const isShort = Boolean(v.isShort || v.duration === "Shorts");
          const targetUrl = isShort
            ? `https://www.youtube.com/shorts/${escapeHtml(v.id)}`
            : `https://www.youtube.com/watch?v=${escapeHtml(v.id)}`;
          return `
        <a href="${targetUrl}" class="g-vid-card${isShort ? " is-short" : ""}" data-vid="${escapeHtml(v.id)}">
          <div class="g-vid-thumb">
            <img src="${escapeHtml(v.thumbnail)}" alt="${escapeHtml(v.title)}" loading="lazy"${
              isShort
                ? ` onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${escapeHtml(v.id)}/mqdefault.jpg'"`
                : ""
            } />
            <span class="g-vid-dur${isShort ? " is-short" : ""}">${escapeHtml(isShort ? "Shorts" : v.duration)}</span>
          </div>
          <div class="g-vid-body">
            <div class="g-vid-title">${escapeHtml(v.title)}</div>
            <div class="g-vid-meta">YouTube${isShort ? " Shorts" : ""} · ${escapeHtml(v.author)}${v.views ? ` · ${escapeHtml(v.views)}` : ""}${v.published ? ` · ${escapeHtml(v.published)}` : ""}</div>
          </div>
        </a>`;
        })
        .join("")}</div>
        ${
          videoContinuation
            ? `<div class="g-load-more-wrap g-vid-more">
                <button type="button" id="g-load-more-btn" class="g-load-more-btn">もっと表示</button>
              </div>`
            : ""
        }`
    : `<div class="g-empty">動画が見つかりませんでした。</div>`;

  const newsHtml = newsResults.length
    ? `<div class="g-news-list">${newsResults
        .map(
          (n) => `
        <a href="${escapeHtml(n.url)}" class="g-news-card">
          <div class="g-news-source">${escapeHtml(n.source)}</div>
          <div class="g-news-title">${escapeHtml(n.title)}</div>
          <div class="g-news-date">${escapeHtml(n.pubDate)}</div>
        </a>`
        )
        .join("")}</div>`
    : `<div class="g-empty">ニュースが見つかりませんでした。</div>`;

  const relatedHtml =
    mode === "all" && related.length > 0
      ? `<section class="g-related">
          <h2 class="g-related-heading">関連性の高い検索</h2>
          <div class="g-related-grid">
            ${related
              .map(
                (term) => `
              <a href="${escapeHtml(`${origin}/search?q=${encodeURIComponent(term)}&hl=${encodeURIComponent(hl)}`)}" class="g-related-chip">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <span>${escapeHtml(term)}</span>
              </a>`
              )
              .join("")}
          </div>
        </section>`
      : "";

  const knowledgePanelHtml =
    mode === "all" && wiki
      ? `<aside class="g-kp">
          ${wiki.thumbnail ? `<img src="${escapeHtml(wiki.thumbnail)}" alt="${escapeHtml(wiki.title)}" class="g-kp-img" />` : ""}
          <div class="g-kp-body">
            <h2 class="g-kp-title">${escapeHtml(wiki.title)}</h2>
            ${wiki.description ? `<div class="g-kp-sub">${escapeHtml(wiki.description)}</div>` : ""}
            <p class="g-kp-extract">${escapeHtml(wiki.extract)}</p>
            <a href="${escapeHtml(wiki.url)}" class="g-kp-link">Wikipedia で詳細を見る →</a>
          </div>
        </aside>`
      : "";

  const paginationHtml =
    mode === "all" && webResults.length > 0
      ? `<nav class="g-pager" aria-label="ページ送り">
          ${currentPage > 0 ? `<a href="${escapeHtml(makePageUrl(currentPage - 1))}" class="g-page-nav">‹ 前へ</a>` : ""}
          <div class="g-pager-brand">
            <span class="gb-blue">G</span>
            ${Array.from({ length: 8 })
              .map((_, i) => {
                const active = i === currentPage;
                return `<a href="${escapeHtml(makePageUrl(i))}" class="g-page-num ${active ? "active" : ""}">
                  <span class="${active ? "gb-red" : "gb-yellow"}">o</span>
                  <span class="g-page-digit">${i + 1}</span>
                </a>`;
              })
              .join("")}
            <span class="gb-blue">g</span><span class="gb-green">l</span><span class="gb-red">e</span>
          </div>
          <a href="${escapeHtml(makePageUrl(currentPage + 1))}" class="g-page-nav">次へ ›</a>
        </nav>`
      : "";

  return `<!DOCTYPE html>
<html lang="${escapeHtml(hl)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(q)} - Google 検索</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", Arial, sans-serif; background: #ffffff; color: #202124; -webkit-font-smoothing: antialiased; }
    a { text-decoration: none; color: inherit; }
    .g-header { position: sticky; top: 0; z-index: 40; background: #ffffff; border-bottom: 1px solid #ebebeb; }
    .g-header-top { max-width: 1220px; margin: 0 auto; padding: 20px 24px 12px; display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
    .g-logo-link { display: flex; align-items: center; flex-shrink: 0; }
    .g-search-wrap { position: relative; flex: 1; max-width: 690px; min-width: 240px; }
    .g-search-form { display: flex; align-items: center; height: 46px; background: #ffffff; border: 1px solid #dfe1e5; border-radius: 24px; padding: 0 14px 0 20px; box-shadow: 0 1px 6px rgba(32, 33, 36, 0.08); transition: box-shadow 0.15s, border-color 0.15s; }
    .g-search-form:hover, .g-search-form:focus-within { box-shadow: 0 2px 8px rgba(32, 33, 36, 0.16); border-color: rgba(223, 225, 229, 0); }
    .g-search-input { flex: 1; border: none; outline: none; font-size: 16px; color: #202124; background: transparent; min-width: 0; }
    .g-clear-btn { background: none; border: none; color: #70757a; font-size: 20px; cursor: pointer; padding: 4px 10px; line-height: 1; }
    .g-divider { width: 1px; height: 24px; background: #dadce0; margin: 0 4px; }
    .g-submit-btn { background: none; border: none; cursor: pointer; padding: 6px 8px; display: flex; align-items: center; justify-content: center; }
    .g-suggest-box { display: none; position: absolute; top: 50px; left: 0; right: 0; background: #ffffff; border: 1px solid #dfe1e5; border-radius: 18px; box-shadow: 0 6px 18px rgba(32, 33, 36, 0.18); padding: 8px 0; z-index: 60; }
    .g-suggest-item { display: flex; align-items: center; gap: 12px; padding: 9px 18px; font-size: 14px; color: #202124; cursor: pointer; }
    .g-suggest-item:hover { background: #f1f3f4; }
    .g-tabs { max-width: 1220px; margin: 0 auto; padding: 0 24px 0 144px; display: flex; gap: 22px; overflow-x: auto; }
    .g-tab { display: inline-flex; align-items: center; gap: 6px; padding: 10px 4px 11px; font-size: 14px; color: #5f6368; border-bottom: 3px solid transparent; white-space: nowrap; font-weight: 500; }
    .g-tab:hover { color: #202124; }
    .g-tab.active { color: #1a73e8; border-bottom-color: #1a73e8; }
    .g-main { max-width: 1220px; margin: 0 auto; padding: 14px 24px 48px 144px; }
    .g-stats { font-size: 13px; color: #70757a; margin-bottom: 18px; }
    .g-columns { display: flex; gap: 44px; align-items: flex-start; }
    .g-results-col { flex: 1; max-width: 652px; min-width: 0; }
    .g-result { margin-bottom: 28px; }
    .g-cite-row { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; }
    .g-fav-wrap { width: 28px; height: 28px; border-radius: 50%; background: #f1f3f4; border: 1px solid #dadce0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
    .g-fav { width: 16px; height: 16px; object-fit: contain; }
    .g-cite-text { min-width: 0; }
    .g-site-name { font-size: 14px; color: #202124; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .g-url-line { font-size: 12px; color: #4d5156; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .g-title-h3 { margin: 2px 0 4px; font-weight: 400; font-size: 20px; line-height: 1.35; }
    .g-title-link { color: #1a0dab; }
    .g-title-link:hover { text-decoration: underline; }
    .g-title-link:visited { color: #681da8; }
    .g-snippet { font-size: 14px; line-height: 1.58; color: #4d5156; word-break: break-word; }
    .g-snippet b, .g-snippet strong { font-weight: 600; color: #202124; }
    .g-sitelinks { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px 18px; }
    .g-sitelink { font-size: 13px; color: #1a0dab; }
    .g-sitelink:hover { text-decoration: underline; }
    .g-kp { width: 340px; flex-shrink: 0; border: 1px solid #dadce0; border-radius: 16px; overflow: hidden; background: #ffffff; }
    .g-kp-img { width: 100%; max-height: 200px; object-fit: cover; display: block; background: #f8f9fa; }
    .g-kp-body { padding: 16px 18px; }
    .g-kp-title { margin: 0 0 4px; font-size: 22px; font-weight: 500; color: #202124; }
    .g-kp-sub { font-size: 13px; color: #5f6368; margin-bottom: 10px; }
    .g-kp-extract { font-size: 13.5px; line-height: 1.58; color: #4d5156; margin: 0 0 12px; }
    .g-kp-link { font-size: 13px; color: #1a73e8; font-weight: 500; }
    .g-kp-link:hover { text-decoration: underline; }
    .g-related { margin-top: 32px; padding-top: 20px; border-top: 1px solid #ebebeb; }
    .g-related-heading { font-size: 18px; font-weight: 400; margin: 0 0 14px; color: #202124; }
    .g-related-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; }
    .g-related-chip { display: flex; align-items: center; gap: 12px; background: #f1f3f4; border-radius: 24px; padding: 11px 16px; font-size: 14px; color: #202124; transition: background 0.15s; }
    .g-related-chip:hover { background: #e8eaed; }
    .g-pager { margin-top: 36px; display: flex; align-items: center; justify-content: center; gap: 18px; }
    .g-pager-brand { display: flex; align-items: flex-start; font-size: 28px; font-weight: 500; letter-spacing: 1px; }
    .gb-blue { color: #4285F4; } .gb-red { color: #EA4335; } .gb-yellow { color: #FBBC05; } .gb-green { color: #34A853; }
    .g-page-num { display: flex; flex-direction: column; align-items: center; margin: 0 2px; }
    .g-page-digit { font-size: 13px; color: #4285F4; margin-top: 2px; }
    .g-page-num.active .g-page-digit { color: #202124; font-weight: 700; }
    .g-page-nav { font-size: 14px; color: #1a73e8; padding: 6px 10px; border-radius: 6px; }
    .g-page-nav:hover { background: #e8f0fe; }
    .g-img-layout { display: flex; gap: 24px; align-items: flex-start; }
    .g-img-col { flex: 1; min-width: 0; }
    .g-img-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 14px; }
    .g-img-card { display: flex; flex-direction: column; width: 100%; padding: 0; text-align: left; font-family: inherit; cursor: pointer; border-radius: 12px; overflow: hidden; border: 1px solid #ebebeb; background: #fff; transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s; }
    .g-img-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }
    .g-img-card.selected { border-color: #1a73e8; box-shadow: 0 0 0 2px #1a73e8; }
    .g-img-thumb-box { width: 100%; height: 155px; background: #f1f3f4; overflow: hidden; }
    .g-img-thumb-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .g-img-meta { width: 100%; padding: 8px 10px; }
    .g-img-domain { font-size: 11px; color: #5f6368; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .g-img-title { font-size: 12.5px; color: #202124; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .g-img-preview { display: none; width: 400px; flex-shrink: 0; position: sticky; top: 120px; max-height: calc(100vh - 136px); background: #202124; color: #e8eaed; border-radius: 18px; border: 1px solid #3c4043; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.24); overflow: hidden; flex-direction: column; }
    .g-img-layout.has-preview .g-img-preview { display: flex; }
    .g-prev-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-bottom: 1px solid #303134; }
    .g-prev-site { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13.5px; font-weight: 500; color: #e8eaed; }
    .g-prev-site:hover .g-prev-domain { text-decoration: underline; }
    .g-prev-fav { width: 18px; height: 18px; border-radius: 50%; background: #fff; flex-shrink: 0; }
    .g-prev-domain { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .g-prev-controls { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .g-prev-icon-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background: transparent; color: #bdc1c6; font-size: 20px; line-height: 1; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s, color 0.15s; }
    .g-prev-icon-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.12); color: #ffffff; }
    .g-prev-icon-btn:disabled { opacity: 0.35; cursor: default; }
    .g-prev-stage { display: flex; align-items: center; justify-content: center; background: #171717; padding: 12px; min-height: 220px; max-height: 360px; overflow: hidden; cursor: pointer; }
    .g-prev-stage img { max-width: 100%; max-height: 336px; object-fit: contain; border-radius: 8px; display: block; }
    .g-prev-footer { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; }
    .g-prev-title-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .g-prev-title { flex: 1; min-width: 0; font-size: 14.5px; font-weight: 500; line-height: 1.4; color: #e8eaed; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .g-prev-title:hover { text-decoration: underline; }
    .g-prev-visit-btn { flex-shrink: 0; display: inline-flex; align-items: center; gap: 4px; padding: 8px 16px; border-radius: 20px; background: #a8c7fa; color: #062e6f; font-size: 13px; font-weight: 600; white-space: nowrap; transition: background 0.15s; }
    .g-prev-visit-btn:hover { background: #d3e3fd; }
    .g-prev-hint { font-size: 11.5px; color: #9aa0a6; }
    .g-vid-list { display: flex; flex-direction: column; gap: 18px; max-width: 720px; }
    .g-vid-card { display: flex; gap: 16px; padding: 10px; border-radius: 12px; border: 1px solid #ebebeb; transition: background 0.15s; }
    .g-vid-card:hover { background: #f8f9fa; }
    .g-vid-thumb { position: relative; width: 192px; height: 108px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: #000; }
    .g-vid-card.is-short .g-vid-thumb { width: 192px; height: 152px; display: flex; align-items: center; justify-content: center; background: #121212; }
    .g-vid-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .g-vid-card.is-short .g-vid-thumb img { width: 86px; height: 152px; object-fit: cover; border-radius: 6px; }
    .g-vid-dur { position: absolute; bottom: 6px; right: 6px; background: rgba(0, 0, 0, 0.8); color: #fff; font-size: 11px; padding: 2px 6px; border-radius: 4px; }
    .g-vid-dur.is-short { background: #ff0000; font-weight: 700; }
    .g-vid-body { min-width: 0; display: flex; flex-direction: column; justify-content: center; }
    .g-vid-title { font-size: 17px; color: #1a0dab; line-height: 1.35; margin-bottom: 6px; }
    .g-vid-card:hover .g-vid-title { text-decoration: underline; }
    .g-vid-meta { font-size: 13px; color: #4d5156; }
    .g-news-list { display: flex; flex-direction: column; gap: 14px; max-width: 720px; }
    .g-news-card { display: block; padding: 14px 16px; border: 1px solid #dadce0; border-radius: 12px; transition: background 0.15s; }
    .g-news-card:hover { background: #f8f9fa; }
    .g-news-source { font-size: 12px; font-weight: 600; color: #1a73e8; margin-bottom: 4px; }
    .g-news-title { font-size: 16px; color: #1a0dab; line-height: 1.4; margin-bottom: 6px; }
    .g-news-date { font-size: 12px; color: #5f6368; }
    .g-empty { padding: 32px 0; color: #4d5156; font-size: 15px; }
    .g-load-more-wrap { margin-top: 24px; display: flex; justify-content: center; }
    .g-load-more-wrap.g-vid-more { max-width: 720px; }
    .g-load-more-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 240px; padding: 11px 28px; border-radius: 24px; background: #f1f3f4; border: 1px solid #dadce0; color: #202124; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.15s, border-color 0.15s; }
    .g-load-more-btn:hover:not(:disabled) { background: #e8eaed; border-color: #c6c9ce; }
    .g-load-more-btn:disabled { opacity: 0.65; cursor: default; }
    .g-tab-ai { gap: 6px; }
    .g-tab-ai.active { color: #1967d2; border-bottom-color: #6b4fbb; }
    .g-aim-layout { display: flex; gap: 32px; align-items: flex-start; }
    .g-aim-main { flex: 1; max-width: 740px; min-width: 0; }
    .g-aim-thread { display: flex; flex-direction: column; gap: 20px; }
    .g-aim-user-msg { align-self: flex-end; background: #e8f0fe; color: #174ea6; padding: 10px 16px; border-radius: 18px 18px 4px 18px; font-size: 15px; font-weight: 500; max-width: 85%; }
    .g-aim-card { background: linear-gradient(180deg, #f8faff 0%, #ffffff 100%); border: 1px solid #d2e3fc; border-radius: 16px; padding: 20px 22px; box-shadow: 0 2px 10px rgba(26, 115, 232, 0.06); }
    .g-aim-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #1a73e8; margin-bottom: 12px; }
    .g-aim-body { font-size: 15px; line-height: 1.72; color: #202124; word-break: break-word; }
    .g-aim-body h1, .g-aim-body h2, .g-aim-body h3 { margin: 14px 0 8px; font-size: 17px; font-weight: 600; color: #1a1b1e; }
    .g-aim-body p { margin: 0 0 10px; }
    .g-aim-body ul, .g-aim-body ol { margin: 6px 0 12px; padding-left: 22px; }
    .g-aim-body li { margin-bottom: 5px; }
    .g-aim-body code { background: #f1f3f4; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 13px; }
    .g-aim-body pre { background: #202124; color: #f8f9fa; padding: 12px 14px; border-radius: 10px; overflow-x: auto; font-size: 13px; }
    .g-aim-body pre code { background: transparent; padding: 0; color: inherit; }
    .g-aim-body a { color: #1a73e8; text-decoration: underline; }
    .g-aim-skeleton { display: flex; flex-direction: column; gap: 10px; }
    .g-aim-shimmer { height: 14px; border-radius: 7px; background: linear-gradient(90deg, #e8f0fe 25%, #f1f3f4 50%, #e8f0fe 75%); background-size: 200% 100%; animation: g-shimmer 1.4s infinite; }
    @keyframes g-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    .g-aim-followup { margin-top: 20px; display: flex; align-items: center; gap: 10px; background: #ffffff; border: 1px solid #dadce0; border-radius: 26px; padding: 6px 8px 6px 18px; box-shadow: 0 2px 8px rgba(32, 33, 36, 0.08); }
    .g-aim-followup input { flex: 1; border: none; outline: none; font-size: 15px; color: #202124; min-width: 0; }
    .g-aim-followup button { background: #1a73e8; color: #fff; border: none; border-radius: 20px; padding: 8px 18px; font-size: 13.5px; font-weight: 600; cursor: pointer; }
    .g-aim-followup button:disabled { opacity: 0.55; cursor: default; }
    .g-aim-sources { width: 320px; flex-shrink: 0; border: 1px solid #dadce0; border-radius: 16px; padding: 16px; background: #ffffff; }
    .g-aim-sources-title { font-size: 14px; font-weight: 600; color: #202124; margin: 0 0 12px; }
    .g-aim-source-list { display: flex; flex-direction: column; gap: 10px; }
    .g-aim-source-card { display: flex; align-items: flex-start; gap: 10px; padding: 10px; border-radius: 10px; background: #f8f9fa; border: 1px solid #ebebeb; transition: background 0.15s; }
    .g-aim-source-card:hover { background: #e8f0fe; }
    .g-aim-source-fav { width: 16px; height: 16px; border-radius: 4px; margin-top: 2px; flex-shrink: 0; }
    .g-aim-source-name { font-size: 13px; font-weight: 500; color: #1a0dab; line-height: 1.35; }
    .g-aim-source-domain { font-size: 11px; color: #5f6368; margin-top: 2px; word-break: break-all; }
    .g-aim-error { color: #c5221f; background: #fce8e6; border: 1px solid #f6aea9; padding: 12px 14px; border-radius: 10px; font-size: 13.5px; line-height: 1.5; }
    @media (max-width: 960px) {
      .g-tabs, .g-main { padding-left: 20px; padding-right: 20px; }
      .g-columns, .g-aim-layout { flex-direction: column; }
      .g-kp, .g-aim-sources { width: 100%; }
      .g-related-grid { grid-template-columns: 1fr; }
      .g-img-preview { position: fixed; left: 12px; right: 12px; bottom: 12px; top: auto; width: auto; max-height: 76vh; z-index: 80; }
      .g-prev-stage { min-height: 170px; max-height: 240px; }
      .g-prev-stage img { max-height: 220px; }
    }
  </style>
</head>
<body>
  <header class="g-header">
    <div class="g-header-top">
      <a href="${escapeHtml(`${origin}/?hl=${encodeURIComponent(hl)}`)}" class="g-logo-link" title="Google ホーム">
        ${GOOGLE_WORDMARK_SVG}
      </a>
      <div class="g-search-wrap">
        <form action="${escapeHtml(`${origin}/search`)}" method="GET" class="g-search-form" id="g-search-form">
          <input type="hidden" name="hl" value="${escapeHtml(hl)}" />
          ${mode === "aim" ? `<input type="hidden" name="udm" value="50" />` : mode !== "all" ? `<input type="hidden" name="tbm" value="${escapeHtml(mode)}" />` : ""}
          <input type="text" name="q" id="g-search-input" class="g-search-input" value="${escapeHtml(q)}" autocomplete="off" placeholder="${mode === "aim" ? "AI モードで質問・検索..." : "Google で検索..."}" />
          <button type="button" class="g-clear-btn" id="g-clear-btn" title="クリア">&times;</button>
          <span class="g-divider"></span>
          <button type="submit" class="g-submit-btn" title="検索">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4285F4" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>
        </form>
        <div class="g-suggest-box" id="g-suggest-box"></div>
      </div>
    </div>
    <nav class="g-tabs">
      <a href="${escapeHtml(makeTabUrl("aim"))}" class="g-tab g-tab-ai ${mode === "aim" ? "active" : ""}">✨ AI モード</a>
      <a href="${escapeHtml(makeTabUrl("all"))}" class="g-tab ${mode === "all" ? "active" : ""}">すべて</a>
      <a href="${escapeHtml(makeTabUrl("isch"))}" class="g-tab ${mode === "isch" ? "active" : ""}">画像</a>
      <a href="${escapeHtml(makeTabUrl("vid"))}" class="g-tab ${mode === "vid" ? "active" : ""}">動画</a>
      <a href="${escapeHtml(makeTabUrl("nws"))}" class="g-tab ${mode === "nws" ? "active" : ""}">ニュース</a>
    </nav>
  </header>

  <main class="g-main">
    <div class="g-stats">${mode === "aim" ? "Google AI モード (Gemini + Web 検索グラウンディング)" : `検索時間: ${escapeHtml(elapsed)} 秒`}</div>
    ${
      mode === "aim"
        ? `<div class="g-aim-layout">
            <div class="g-aim-main">
              <div class="g-aim-thread" id="g-aim-thread"></div>
              <form class="g-aim-followup" id="g-aim-followup-form" data-no-intercept="true">
                <input type="text" id="g-aim-followup-input" placeholder="続けて質問する..." autocomplete="off" />
                <button type="submit" id="g-aim-followup-btn">送信</button>
              </form>
            </div>
            <aside class="g-aim-sources" id="g-aim-sources">
              <h3 class="g-aim-sources-title">参照元サイト</h3>
              <div class="g-aim-source-list" id="g-aim-source-list">
                <div style="font-size:12.5px;color:#70757a;">関連ソースを読み込んでいます...</div>
              </div>
            </aside>
          </div>`
        : mode === "isch"
        ? imagesHtml
        : mode === "vid"
        ? videosHtml
        : mode === "nws"
        ? newsHtml
        : `<div class="g-columns">
            <div class="g-results-col">
              ${webResultsHtml}
              ${relatedHtml}
              ${paginationHtml}
            </div>
            ${knowledgePanelHtml}
          </div>`
    }
  </main>

  <script>
    (function() {
      var realParentRef = window.parent;
      var input = document.getElementById("g-search-input");
      var clearBtn = document.getElementById("g-clear-btn");
      var suggestBox = document.getElementById("g-suggest-box");
      var origin = ${JSON.stringify(origin)};
      var hl = ${JSON.stringify(hl)};
      var mode = ${JSON.stringify(mode)};
      var initialQuery = ${JSON.stringify(q)};
      var suggestEndpoint = ${JSON.stringify(suggestEndpoint)};
      var aiEndpoint = ${JSON.stringify(aiEndpoint)};
      var moreEndpoint = ${JSON.stringify(moreEndpoint)};
      var imgOffset = ${start + 40};
      var vidContinuation = ${JSON.stringify(videoContinuation)};

      function escapeHtmlClient(s) {
        return String(s || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      if (clearBtn && input) {
        clearBtn.addEventListener("click", function() {
          input.value = "";
          input.focus();
          if (suggestBox) suggestBox.style.display = "none";
        });
      }

      var debounceTimer = null;
      if (input && suggestBox) {
        input.addEventListener("input", function() {
          var val = input.value.trim();
          if (debounceTimer) clearTimeout(debounceTimer);
          if (!val) {
            suggestBox.style.display = "none";
            return;
          }
          debounceTimer = setTimeout(function() {
            fetch(suggestEndpoint + "?q=" + encodeURIComponent(val) + "&hl=" + encodeURIComponent(hl))
              .then(function(r) { return r.json(); })
              .then(function(list) {
                if (!Array.isArray(list) || list.length === 0) {
                  suggestBox.style.display = "none";
                  return;
                }
                suggestBox.innerHTML = "";
                list.forEach(function(item) {
                  var div = document.createElement("div");
                  div.className = "g-suggest-item";
                  div.textContent = item;
                  div.addEventListener("mousedown", function(ev) {
                    ev.preventDefault();
                    var suffix = mode === "aim" ? "&udm=50" : (mode !== "all" ? "&tbm=" + encodeURIComponent(mode) : "");
                    var url = origin + "/search?q=" + encodeURIComponent(item) + "&hl=" + encodeURIComponent(hl) + suffix;
                    realParentRef.postMessage({ type: "IFRAME_NAVIGATE", url: url }, "*");
                  });
                  suggestBox.appendChild(div);
                });
                suggestBox.style.display = "block";
              })
              .catch(function() {});
          }, 180);
        });
        input.addEventListener("blur", function() {
          setTimeout(function() { suggestBox.style.display = "none"; }, 150);
        });
      }

      if (mode === "isch") {
        var imgLayout = document.getElementById("g-img-layout");
        var imgGridEl = document.getElementById("g-img-grid");
        var prevBox = document.getElementById("g-img-preview");
        var prevSiteLink = document.getElementById("g-prev-site-link");
        var prevFav = document.getElementById("g-prev-fav");
        var prevDomain = document.getElementById("g-prev-domain");
        var prevImgLink = document.getElementById("g-prev-img-link");
        var prevImg = document.getElementById("g-prev-img");
        var prevTitle = document.getElementById("g-prev-title");
        var prevVisit = document.getElementById("g-prev-visit");
        var prevBtnPrev = document.getElementById("g-prev-prev");
        var prevBtnNext = document.getElementById("g-prev-next");
        var prevBtnClose = document.getElementById("g-prev-close");
        var selectedCardEl = null;

        function getImgCards() {
          return imgGridEl ? Array.prototype.slice.call(imgGridEl.querySelectorAll(".g-img-card")) : [];
        }

        function openImagePreview(card) {
          if (!card || !imgLayout || !prevBox) return;
          var cards = getImgCards();
          var idx = cards.indexOf(card);
          if (selectedCardEl && selectedCardEl !== card) {
            selectedCardEl.classList.remove("selected");
          }
          selectedCardEl = card;
          card.classList.add("selected");

          var purl = card.getAttribute("data-purl") || "#";
          var murl = card.getAttribute("data-murl") || "";
          var turl = card.getAttribute("data-turl") || "";
          var title = card.getAttribute("data-title") || "";
          var domain = card.getAttribute("data-domain") || "";

          if (prevSiteLink) prevSiteLink.href = purl;
          if (prevImgLink) prevImgLink.href = purl;
          if (prevTitle) {
            prevTitle.href = purl;
            prevTitle.textContent = title || domain;
          }
          if (prevVisit) prevVisit.href = purl;
          if (prevDomain) prevDomain.textContent = domain;
          if (prevFav) {
            if (domain) {
              prevFav.style.display = "block";
              prevFav.src = "https://www.google.com/s2/favicons?sz=32&domain=" + encodeURIComponent(domain);
            } else {
              prevFav.style.display = "none";
            }
          }
          if (prevImg) {
            prevImg.alt = title;
            prevImg.onerror = function() {
              if (turl && prevImg.src !== turl) {
                prevImg.onerror = null;
                prevImg.src = turl;
              }
            };
            prevImg.src = murl || turl;
          }
          if (prevBtnPrev) prevBtnPrev.disabled = idx <= 0;
          if (prevBtnNext) prevBtnNext.disabled = idx < 0 || idx >= cards.length - 1;

          imgLayout.classList.add("has-preview");
          prevBox.setAttribute("aria-hidden", "false");
        }

        function closeImagePreview() {
          if (!imgLayout || !prevBox) return;
          imgLayout.classList.remove("has-preview");
          prevBox.setAttribute("aria-hidden", "true");
          if (selectedCardEl) {
            selectedCardEl.classList.remove("selected");
            selectedCardEl = null;
          }
        }

        if (imgGridEl) {
          imgGridEl.addEventListener("click", function(ev) {
            var target = ev.target;
            while (target && target !== imgGridEl) {
              if (target.classList && target.classList.contains("g-img-card")) {
                ev.preventDefault();
                openImagePreview(target);
                return;
              }
              target = target.parentElement;
            }
          });
        }
        if (prevBtnClose) {
          prevBtnClose.addEventListener("click", closeImagePreview);
        }
        if (prevBtnPrev) {
          prevBtnPrev.addEventListener("click", function() {
            var cards = getImgCards();
            var idx = selectedCardEl ? cards.indexOf(selectedCardEl) : -1;
            if (idx > 0) {
              openImagePreview(cards[idx - 1]);
              cards[idx - 1].scrollIntoView({ block: "nearest", behavior: "smooth" });
            }
          });
        }
        if (prevBtnNext) {
          prevBtnNext.addEventListener("click", function() {
            var cards = getImgCards();
            var idx = selectedCardEl ? cards.indexOf(selectedCardEl) : -1;
            if (idx >= 0 && idx < cards.length - 1) {
              openImagePreview(cards[idx + 1]);
              cards[idx + 1].scrollIntoView({ block: "nearest", behavior: "smooth" });
            }
          });
        }
        document.addEventListener("keydown", function(ev) {
          if (ev.key === "Escape" && imgLayout && imgLayout.classList.contains("has-preview")) {
            closeImagePreview();
          }
        });
      }

      var loadMoreBtn = document.getElementById("g-load-more-btn");
      if (loadMoreBtn && (mode === "isch" || mode === "vid")) {
        var seenMoreKeys = {};
        if (mode === "isch") {
          var existingImgs = document.querySelectorAll("#g-img-grid img");
          for (var ei = 0; ei < existingImgs.length; ei++) {
            var srcAttr = existingImgs[ei].getAttribute("src");
            if (srcAttr) seenMoreKeys[srcAttr] = true;
          }
        } else {
          var existingVids = document.querySelectorAll("#g-vid-list a");
          for (var evi = 0; evi < existingVids.length; evi++) {
            var vidAttr = existingVids[evi].getAttribute("data-vid") || existingVids[evi].getAttribute("href");
            if (vidAttr) seenMoreKeys[vidAttr] = true;
          }
        }

        loadMoreBtn.addEventListener("click", function() {
          if (loadMoreBtn.disabled) return;
          loadMoreBtn.disabled = true;
          loadMoreBtn.textContent = "読み込み中...";
          var qs = "q=" + encodeURIComponent(initialQuery) + "&mode=" + encodeURIComponent(mode) + "&hl=" + encodeURIComponent(hl);
          if (mode === "isch") {
            qs += "&offset=" + encodeURIComponent(String(imgOffset));
          } else {
            qs += "&continuation=" + encodeURIComponent(vidContinuation || "");
          }
          fetch(moreEndpoint + "?" + qs)
            .then(function(r) { return r.json(); })
            .then(function(data) {
              var items = Array.isArray(data && data.items) ? data.items : [];
              var added = 0;
              if (mode === "isch") {
                var grid = document.getElementById("g-img-grid");
                if (grid) {
                  items.forEach(function(img) {
                    var key = img.turl || img.murl || "";
                    if (!key || seenMoreKeys[key]) return;
                    seenMoreKeys[key] = true;
                    added++;
                    var cardBtn = document.createElement("button");
                    cardBtn.type = "button";
                    cardBtn.className = "g-img-card";
                    cardBtn.title = img.title || "";
                    cardBtn.setAttribute("data-purl", img.purl || img.murl || key);
                    cardBtn.setAttribute("data-murl", img.murl || img.turl || key);
                    cardBtn.setAttribute("data-turl", img.turl || img.murl || key);
                    cardBtn.setAttribute("data-title", img.title || "");
                    cardBtn.setAttribute("data-domain", img.domain || "");
                    cardBtn.innerHTML =
                      '<div class="g-img-thumb-box">' +
                        '<img src="' + escapeHtmlClient(img.turl || img.murl) + '" alt="' + escapeHtmlClient(img.title || "") + '" loading="lazy" onerror="this.onerror=null;this.src=\\'' + escapeHtmlClient(img.murl || img.turl) + '\\'" />' +
                      '</div>' +
                      '<div class="g-img-meta">' +
                        '<div class="g-img-domain">' + escapeHtmlClient(img.domain || "") + '</div>' +
                        '<div class="g-img-title">' + escapeHtmlClient(img.title || "") + '</div>' +
                      '</div>';
                    grid.appendChild(cardBtn);
                  });
                }
                if (typeof data.nextOffset === "number") {
                  imgOffset = data.nextOffset;
                } else {
                  imgOffset += 40;
                }
                if (added === 0 || !data.hasMore) {
                  loadMoreBtn.textContent = "これ以上の画像はありません";
                  loadMoreBtn.disabled = true;
                } else {
                  loadMoreBtn.textContent = "もっと表示";
                  loadMoreBtn.disabled = false;
                }
              } else {
                var list = document.getElementById("g-vid-list");
                if (list) {
                  items.forEach(function(v) {
                    var vidId = String(v.id || "");
                    if (!vidId || seenMoreKeys[vidId]) return;
                    seenMoreKeys[vidId] = true;
                    added++;
                    var isShort = Boolean(v.isShort || v.duration === "Shorts");
                    var vUrl = isShort
                      ? "https://www.youtube.com/shorts/" + vidId
                      : "https://www.youtube.com/watch?v=" + vidId;
                    var a = document.createElement("a");
                    a.className = isShort ? "g-vid-card is-short" : "g-vid-card";
                    a.href = vUrl;
                    a.setAttribute("data-vid", vidId);
                    var metaParts = [isShort ? "YouTube Shorts" : "YouTube", v.author || "YouTube"];
                    if (v.views) metaParts.push(v.views);
                    if (v.published) metaParts.push(v.published);
                    var thumbSrc = v.thumbnail || (isShort
                      ? "https://i.ytimg.com/vi/" + vidId + "/oardefault.jpg"
                      : "https://i.ytimg.com/vi/" + vidId + "/mqdefault.jpg");
                    a.innerHTML =
                      '<div class="g-vid-thumb">' +
                        '<img src="' + escapeHtmlClient(thumbSrc) + '" alt="' + escapeHtmlClient(v.title || "") + '" loading="lazy"' + (isShort ? ' onerror="this.onerror=null;this.src=\\'https://i.ytimg.com/vi/' + escapeHtmlClient(vidId) + '/mqdefault.jpg\\'"' : '') + ' />' +
                        '<span class="g-vid-dur' + (isShort ? ' is-short' : '') + '">' + escapeHtmlClient(isShort ? "Shorts" : (v.duration || "動画")) + '</span>' +
                      '</div>' +
                      '<div class="g-vid-body">' +
                        '<div class="g-vid-title">' + escapeHtmlClient(v.title || "") + '</div>' +
                        '<div class="g-vid-meta">' + escapeHtmlClient(metaParts.join(" · ")) + '</div>' +
                      '</div>';
                    list.appendChild(a);
                  });
                }
                vidContinuation = (data && data.continuation) || "";
                if (!vidContinuation || added === 0) {
                  loadMoreBtn.textContent = "これ以上の動画はありません";
                  loadMoreBtn.disabled = true;
                } else {
                  loadMoreBtn.textContent = "もっと表示";
                  loadMoreBtn.disabled = false;
                }
              }
            })
            .catch(function() {
              loadMoreBtn.textContent = "再試行（もっと表示）";
              loadMoreBtn.disabled = false;
            });
        });
      }

      if (mode === "aim") {
        var threadEl = document.getElementById("g-aim-thread");
        var sourceListEl = document.getElementById("g-aim-source-list");
        var followupForm = document.getElementById("g-aim-followup-form");
        var followupInput = document.getElementById("g-aim-followup-input");
        var followupBtn = document.getElementById("g-aim-followup-btn");
        var conversation = [];

        function renderMarkdownSafe(md) {
          var escaped = escapeHtmlClient(md);
          escaped = escaped.replace(/\`\`\`([\\s\\S]*?)\`\`\`/g, function(_, code) {
            return "<pre><code>" + code.trim() + "</code></pre>";
          });
          escaped = escaped.replace(/\`([^\`]+)\`/g, "<code>$1</code>");
          escaped = escaped.replace(/\\[([^\\]]+)\\]\\((https?:\\/\\/[^)\\s]+)\\)/g, function(_, label, href) {
            return '<a href="' + href + '">' + label + "</a>";
          });
          escaped = escaped.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");
          var lines = escaped.split(/\\r?\\n/);
          var html = [];
          var inUl = false;
          var inOl = false;
          for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (/^###\\s+/.test(line)) {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (inOl) { html.push("</ol>"); inOl = false; }
              html.push("<h3>" + line.replace(/^###\\s+/, "") + "</h3>");
            } else if (/^##\\s+/.test(line)) {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (inOl) { html.push("</ol>"); inOl = false; }
              html.push("<h2>" + line.replace(/^##\\s+/, "") + "</h2>");
            } else if (/^#\\s+/.test(line)) {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (inOl) { html.push("</ol>"); inOl = false; }
              html.push("<h1>" + line.replace(/^#\\s+/, "") + "</h1>");
            } else if (/^[-*]\\s+/.test(line)) {
              if (inOl) { html.push("</ol>"); inOl = false; }
              if (!inUl) { html.push("<ul>"); inUl = true; }
              html.push("<li>" + line.replace(/^[-*]\\s+/, "") + "</li>");
            } else if (/^\\d+\\.\\s+/.test(line)) {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (!inOl) { html.push("<ol>"); inOl = true; }
              html.push("<li>" + line.replace(/^\\d+\\.\\s+/, "") + "</li>");
            } else if (line.trim() === "") {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (inOl) { html.push("</ol>"); inOl = false; }
            } else {
              if (inUl) { html.push("</ul>"); inUl = false; }
              if (inOl) { html.push("</ol>"); inOl = false; }
              html.push("<p>" + line + "</p>");
            }
          }
          if (inUl) html.push("</ul>");
          if (inOl) html.push("</ol>");
          return html.join("");
        }

        function updateSources(sources) {
          if (!sourceListEl) return;
          if (!Array.isArray(sources) || sources.length === 0) {
            sourceListEl.innerHTML = '<div style="font-size:12.5px;color:#70757a;">参照元リンクはありません。</div>';
            return;
          }
          sourceListEl.innerHTML = sources.map(function(s) {
            var domain = "";
            try { domain = new URL(s.url).hostname.replace(/^www\\./, ""); } catch(e) { domain = s.url; }
            var fav = "https://www.google.com/s2/favicons?sz=32&domain=" + encodeURIComponent(domain);
            return '<a href="' + escapeHtmlClient(s.url) + '" class="g-aim-source-card">' +
              '<img src="' + escapeHtmlClient(fav) + '" class="g-aim-source-fav" alt="" onerror="this.style.display=\\'none\\'" />' +
              '<div><div class="g-aim-source-name">' + escapeHtmlClient(s.title || domain) + '</div>' +
              '<div class="g-aim-source-domain">' + escapeHtmlClient(domain) + '</div></div></a>';
          }).join("");
        }

        function askAi(promptText) {
          if (!promptText || !threadEl) return;
          conversation.push({ role: "user", text: promptText });

          var userDiv = document.createElement("div");
          userDiv.className = "g-aim-user-msg";
          userDiv.textContent = promptText;
          threadEl.appendChild(userDiv);

          var card = document.createElement("div");
          card.className = "g-aim-card";
          card.innerHTML = '<div class="g-aim-badge">✨ AI モード</div>' +
            '<div class="g-aim-skeleton">' +
            '<div class="g-aim-shimmer" style="width:92%"></div>' +
            '<div class="g-aim-shimmer" style="width:78%"></div>' +
            '<div class="g-aim-shimmer" style="width:64%"></div>' +
            '</div>';
          threadEl.appendChild(card);
          if (followupBtn) followupBtn.disabled = true;

          var fullAnswer = "";
          var bodyEl = null;
          var hasError = false;
          var gotSources = false;

          function appendText(delta) {
            if (!delta) return;
            fullAnswer += delta;
            if (!bodyEl) {
              card.innerHTML = '<div class="g-aim-badge">✨ AI モード</div><div class="g-aim-body"></div>';
              bodyEl = card.querySelector(".g-aim-body");
            }
            if (bodyEl) {
              bodyEl.innerHTML = renderMarkdownSafe(fullAnswer);
            }
          }

          function showErr(msg) {
            hasError = true;
            card.innerHTML = '<div class="g-aim-badge">✨ AI モード</div>' +
              '<div class="g-aim-error">' + escapeHtmlClient(msg || "応答を取得できませんでした。") + '</div>';
          }

          fetch(aiEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: conversation, hl: hl })
          })
            .then(function(r) {
              var ct = (r.headers.get("content-type") || "").toLowerCase();
              if (!r.ok || ct.indexOf("application/json") !== -1) {
                return r.json().then(function(d) {
                  if (!r.ok || d.error) {
                    showErr(d.error || "応答を取得できませんでした。");
                    conversation.pop();
                    return;
                  }
                  appendText(d.answer || "");
                  conversation.push({ role: "model", text: fullAnswer });
                  updateSources(d.sources || []);
                  gotSources = true;
                });
              }
              if (!r.body || !r.body.getReader) {
                return r.text().then(function(txt) {
                  appendText(txt);
                  conversation.push({ role: "model", text: fullAnswer });
                  updateSources([]);
                });
              }
              var reader = r.body.getReader();
              var decoder = new TextDecoder("utf-8");
              var buffer = "";
              function processLines(chunkStr) {
                buffer += chunkStr;
                var parts = buffer.split(/\\r?\\n/);
                buffer = parts.pop() || "";
                for (var i = 0; i < parts.length; i++) {
                  var line = parts[i].trim();
                  if (line.indexOf("data:") !== 0) continue;
                  var payload = line.slice(5).trim();
                  if (!payload || payload === "[DONE]") continue;
                  try {
                    var ev = JSON.parse(payload);
                    if (ev.type === "chunk" && ev.text) {
                      appendText(ev.text);
                    } else if (ev.type === "sources") {
                      gotSources = true;
                      updateSources(ev.sources || []);
                    } else if (ev.type === "error") {
                      showErr(ev.error);
                    }
                  } catch (e) {}
                }
              }
              function pump() {
                return reader.read().then(function(res) {
                  if (res.done) {
                    if (buffer.trim()) processLines("\\n");
                    if (!hasError) {
                      if (fullAnswer) {
                        conversation.push({ role: "model", text: fullAnswer });
                      } else {
                        showErr("応答を取得できませんでした。");
                        conversation.pop();
                      }
                      if (!gotSources) updateSources([]);
                    } else {
                      conversation.pop();
                    }
                    return;
                  }
                  processLines(decoder.decode(res.value, { stream: true }));
                  return pump();
                });
              }
              return pump();
            })
            .catch(function() {
              showErr("通信エラーが発生しました。");
              conversation.pop();
            })
            .finally(function() {
              if (followupBtn) followupBtn.disabled = false;
            });
        }

        if (initialQuery) {
          askAi(initialQuery);
        }

        if (followupForm && followupInput) {
          followupForm.addEventListener("submit", function(ev) {
            ev.preventDefault();
            var nextQ = followupInput.value.trim();
            if (!nextQ) return;
            followupInput.value = "";
            askAi(nextQ);
          });
        }
      }
    })();
  </script>
</body>
</html>`;
}

function buildIframeBridge(origin, syncUrlJson) {
  return `
  <script>
    (function() {
      var realParent = window.parent;
      try {
        window.onbeforeunload = null;
        Object.defineProperty(window, 'top', { get: function() { return window; }, configurable: true });
        Object.defineProperty(window, 'parent', { get: function() { return window; }, configurable: true });
      } catch(e) {}

      var redirectedUrl = ${syncUrlJson};
      if (redirectedUrl) {
        try {
          realParent.postMessage({ type: "IFRAME_URL_SYNC", url: redirectedUrl }, "*");
        } catch(e) {}
      }

      function extractCleanUrl(rawUrl) {
        if (!rawUrl) return rawUrl;
        try {
          var parsed = new URL(rawUrl, document.baseURI || window.location.href);
          if (parsed.pathname === "/url" || parsed.pathname.endsWith("/url")) {
            var target = parsed.searchParams.get("q") || parsed.searchParams.get("url");
            if (target && /^https?:/i.test(target)) return target;
          }
          if (parsed.pathname === "/l/" || parsed.pathname === "/l") {
            var uddg = parsed.searchParams.get("uddg");
            if (uddg && /^https?:/i.test(uddg)) return decodeURIComponent(uddg);
          }
          if (parsed.hostname.indexOf("bing.com") !== -1 && parsed.pathname.indexOf("/ck/a") !== -1) {
            var u = parsed.searchParams.get("u");
            if (u && u.indexOf("a1") === 0) {
              var b64 = u.slice(2).replace(/-/g, "+").replace(/_/g, "/");
              while (b64.length % 4) b64 += "=";
              var bin = atob(b64);
              var bytes = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              var decoded = new TextDecoder().decode(bytes);
              if (/^https?:/i.test(decoded)) return decoded;
              if (decoded.indexOf("/") === 0) return "https://www.bing.com" + decoded;
            }
          }
          return parsed.toString();
        } catch(e) {}
        return rawUrl;
      }

      function navigateParent(cleanUrl) {
        if (!cleanUrl) return;
        try {
          realParent.postMessage({ type: "IFRAME_NAVIGATE", url: cleanUrl }, "*");
        } catch(e) {}
      }

      window.addEventListener("click", function(e) {
        var curr = e.target;
        var anchor = null;
        while (curr && curr !== document && curr !== document.body) {
          if (curr.tagName === "A") { anchor = curr; break; }
          curr = curr.parentElement;
        }
        if (anchor) {
          anchor.target = "_self";
          var rawHref = anchor.getAttribute("href") || anchor.href;
          if (rawHref && rawHref.indexOf("javascript:") !== 0 && rawHref.indexOf("#") !== 0) {
            var fullHref = anchor.href || rawHref;
            var cleanHref = extractCleanUrl(fullHref);
            if (cleanHref && /^https?:/i.test(cleanHref)) {
              navigateParent(cleanHref);
              e.preventDefault();
              e.stopPropagation();
              if (e.stopImmediatePropagation) e.stopImmediatePropagation();
              return false;
            }
          }
        }
      }, true);

      window.open = function(url) {
        if (url) navigateParent(extractCleanUrl(url));
        return null;
      };

      window.addEventListener("submit", function(e) {
        var form = e.target;
        if (!form || form.tagName !== "FORM" || form.hasAttribute("data-no-intercept")) return;
        form.target = "_self";
        var method = (form.method || "get").toLowerCase();
        var rawAction = form.getAttribute("action");
        var baseUri = document.baseURI || window.location.href;
        var targetUrlObj;
        try {
          if (rawAction && rawAction.trim() !== "") {
            targetUrlObj = new URL(rawAction, baseUri);
          } else {
            var cur = new URL(baseUri);
            targetUrlObj = new URL(cur.origin + cur.pathname);
          }
        } catch(err) {
          return;
        }

        var isDdgForm = method === "post" && /duckduckgo\.com\/(html|lite)/i.test(targetUrlObj.toString());
        if (method === "get" || isDdgForm) {
          try {
            var formData = new FormData(form);
            var seenKeys = {};
            formData.forEach(function(_, key) {
              if (key && !seenKeys[key]) {
                targetUrlObj.searchParams.delete(key);
                seenKeys[key] = true;
              }
            });
            formData.forEach(function(val, key) {
              if (key && typeof val === "string") {
                targetUrlObj.searchParams.append(key, val);
              }
            });
            targetUrlObj.searchParams.delete("igu");
            var cleanFullUrl = extractCleanUrl(targetUrlObj.toString());
            navigateParent(cleanFullUrl);
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            return false;
          } catch(err) {}
        }
      }, true);
    })();
  </script>`;
}

function isForbiddenProxyHost(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) {
    return true;
  }
  const m172 = host.match(/^172\.(\d+)\./);
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) {
    return true;
  }
  if (/^(fc|fd|fe80):/i.test(host)) {
    return true;
  }
  return false;
}

function toModuleProxyUrl(absUrl, moduleProxyPrefix) {
  try {
    const u = new URL(absUrl);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const proto = u.protocol.slice(0, -1);
    return `${moduleProxyPrefix}${proto}/${u.host}${u.pathname}${u.search}${u.hash}`;
  } catch {
    return null;
  }
}

function rewriteCssUrls(css, baseUrl, proxyPrefix) {
  let out = css.replace(/@import\s+(?:"([^"]+)"|'([^']+)')/gi, (full, q1, q2) => {
    const raw = (q1 ?? q2 ?? "").trim();
    if (!raw || /^(data:|blob:|#|var\()/i.test(raw) || raw.includes("/proxy?url=") || raw.includes("/m/")) return full;
    try {
      const abs = new URL(raw, baseUrl).toString();
      return `@import "${proxyPrefix}${encodeURIComponent(abs)}"`;
    } catch {
      return full;
    }
  });
  out = out.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi, (full, q1, q2, q3) => {
    const raw = (q1 ?? q2 ?? q3 ?? "").trim();
    if (!raw || /^(data:|blob:|#|var\()/i.test(raw) || raw.includes("/proxy?url=") || raw.includes("/m/")) return full;
    try {
      const abs = new URL(raw, baseUrl).toString();
      return `url("${proxyPrefix}${encodeURIComponent(abs)}")`;
    } catch {
      return full;
    }
  });
  return out;
}

function rewriteSrcsetAttr(rawSrcset, baseUrl, proxyPrefix) {
  const sentinel = "\u0000SRCSET_SPLIT\u0000";
  return rawSrcset
    .replace(/(\s+\d+(?:\.\d+)?[wx])\s*,\s*/gi, `$1${sentinel}`)
    .replace(/,\s+/g, sentinel)
    .split(sentinel)
    .map((part) => {
      const trimmed = part.trim();
      if (!trimmed) return "";
      const spaceIdx = trimmed.search(/\s/);
      const urlPart = spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx);
      const descPart = spaceIdx === -1 ? "" : trimmed.slice(spaceIdx);
      if (!urlPart || /^(data:|blob:|javascript:|#)/i.test(urlPart) || urlPart.includes("/proxy?url=")) {
        return trimmed;
      }
      try {
        const abs = new URL(decodeHtmlEntities(urlPart), baseUrl).toString();
        return `${proxyPrefix}${encodeURIComponent(abs)}${descPart}`;
      } catch {
        return trimmed;
      }
    })
    .filter(Boolean)
    .join(", ");
}

function rewriteEsModuleSpecifiers(code, baseUrl, moduleProxyPrefix, rewriteRelative = false) {
  const mapSpec = (rawSpec) => {
    const spec = String(rawSpec || "").trim();
    if (
      !spec ||
      /^(?:data:|blob:|javascript:|node:|#)/i.test(spec) ||
      spec.includes("/proxy?url=") ||
      spec.includes("/api/m/") ||
      spec.includes("/m/")
    ) {
      return rawSpec;
    }
    const isRootOrHttp =
      spec.startsWith("/") || spec.startsWith("http://") || spec.startsWith("https://");
    const isDotRelative = spec.startsWith("./") || spec.startsWith("../");
    if (!isRootOrHttp && !(rewriteRelative && isDotRelative)) {
      return rawSpec;
    }
    try {
      const abs = new URL(spec, baseUrl).toString();
      return toModuleProxyUrl(abs, moduleProxyPrefix) || rawSpec;
    } catch {
      return rawSpec;
    }
  };

  let out = code;
  out = out.replace(
    /(^|[;}\r\n])([ \t]*import[ \t]*)(["'])([^"'\r\n]+)\3/g,
    (_full, lead, kw, quote, spec) => `${lead}${kw}${quote}${mapSpec(spec)}${quote}`
  );
  out = out.replace(
    /(^|[;}\r\n])([ \t]*(?:import|export)\b(?:[^{};\r\n"']|\{[^}]*\})*\bfrom[ \t]*)(["'])([^"'\r\n]+)\3/g,
    (_full, lead, clause, quote, spec) => `${lead}${clause}${quote}${mapSpec(spec)}${quote}`
  );
  out = out.replace(
    /(^|[^.\w$])(\bimport\s*\(\s*)(["'])([^"'\r\n]+)\3(\s*(?:,|\)))/g,
    (_full, lead, fn, quote, spec, tail) => `${lead}${fn}${quote}${mapSpec(spec)}${quote}${tail}`
  );
  out = out.replace(
    /(^|[^.\w$])([a-zA-Z_$][\w$]*\.ir\(\s*)(["'])(\/[^"'\r\n]+)\3(\s*\))/g,
    (_full, lead, fn, quote, spec, tail) => `${lead}${fn}${quote}${mapSpec(spec)}${quote}${tail}`
  );
  if (out.includes("__reactRouterManifest")) {
    out = out.replace(
      /(["'])(\/(?:cdn|assets|_next|static|build)\/[^"'\r\n]+\.(?:m?js|css)(?:\?[^"'\r\n]*)?)\1/g,
      (_full, quote, spec) => `${quote}${mapSpec(spec)}${quote}`
    );
  }
  return out;
}

function rewriteWindowTopRefs(code) {
  if (!code || !code.includes(".top")) return code;
  const len = code.length;
  let out = "";
  let chunkStart = 0;
  let i = 0;
  let canRegex = true;
  let prevChar = "";
  const tplStack = [];

  const reRegexPrefix = /[=(,:!&|?{};~^+\-*%<>[\n]/;
  const kwRe = /\b(?:return|case|throw|in|of|typeof|void|delete|await|yield|new|else|do)$/;
  const replaceSegment = (seg) =>
    seg.replace(
      /(?<![.\w$])(?:window|globalThis)(?:\s*\?\s*)?\.top(?![\w$])(?!\s*=(?![=>]))/g,
      "(window.__ABOARD_TAB_ROOT_WIN__||window.top)"
    );

  const skipQuoted = (q) => {
    i++;
    while (i < len) {
      const ch = code[i];
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === q) {
        i++;
        break;
      }
      i++;
    }
    canRegex = false;
    prevChar = q;
  };

  const skipTemplateText = () => {
    while (i < len) {
      const ch = code[i];
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === "`") {
        i++;
        canRegex = false;
        prevChar = "`";
        return;
      }
      if (ch === "$" && code[i + 1] === "{") {
        i += 2;
        out += code.slice(chunkStart, i);
        chunkStart = i;
        tplStack.push(0);
        canRegex = true;
        prevChar = "{";
        return;
      }
      i++;
    }
  };

  while (i < len) {
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      out += replaceSegment(code.slice(chunkStart, i));
      const litStart = i;
      skipQuoted(ch);
      out += code.slice(litStart, i);
      chunkStart = i;
      continue;
    }
    if (ch === "`") {
      out += replaceSegment(code.slice(chunkStart, i));
      const tplStart = i;
      i++;
      chunkStart = tplStart;
      skipTemplateText();
      if (i > chunkStart) {
        out += code.slice(chunkStart, i);
        chunkStart = i;
      }
      continue;
    }
    if (ch === "/") {
      const next = code[i + 1];
      if (next === "/") {
        out += replaceSegment(code.slice(chunkStart, i));
        const cStart = i;
        i += 2;
        while (i < len && code[i] !== "\n" && code[i] !== "\r") i++;
        out += code.slice(cStart, i);
        chunkStart = i;
        continue;
      }
      if (next === "*") {
        out += replaceSegment(code.slice(chunkStart, i));
        const cStart = i;
        i += 2;
        while (i < len && !(code[i] === "*" && code[i + 1] === "/")) i++;
        if (i < len) i += 2;
        out += code.slice(cStart, i);
        chunkStart = i;
        continue;
      }
      if (canRegex) {
        out += replaceSegment(code.slice(chunkStart, i));
        const rStart = i;
        i++;
        let inClass = false;
        while (i < len) {
          const rc = code[i];
          if (rc === "\\") {
            i += 2;
            continue;
          }
          if (rc === "[") inClass = true;
          else if (rc === "]" && inClass) inClass = false;
          else if (rc === "/" && !inClass) {
            i++;
            break;
          } else if (rc === "\n" || rc === "\r") break;
          i++;
        }
        while (i < len && /[a-z]/i.test(code[i])) i++;
        out += code.slice(rStart, i);
        chunkStart = i;
        canRegex = false;
        prevChar = "/";
        continue;
      }
    }
    if (tplStack.length > 0) {
      if (ch === "{") {
        tplStack[tplStack.length - 1]++;
      } else if (ch === "}") {
        if (tplStack[tplStack.length - 1] === 0) {
          out += replaceSegment(code.slice(chunkStart, i));
          i++;
          out += "}";
          tplStack.pop();
          chunkStart = i;
          skipTemplateText();
          if (i > chunkStart) {
            out += code.slice(chunkStart, i);
            chunkStart = i;
          }
          continue;
        } else {
          tplStack[tplStack.length - 1]--;
        }
      }
    }
    if (!/\s/.test(ch)) {
      if (ch === "+" && code[i + 1] === "+") {
        i += 2;
        canRegex = false;
        prevChar = "+";
        continue;
      }
      if (ch === "-" && code[i + 1] === "-") {
        i += 2;
        canRegex = false;
        prevChar = "-";
        continue;
      }
      if (reRegexPrefix.test(ch)) {
        canRegex = true;
        prevChar = ch;
      } else if (/[a-zA-Z_$]/.test(ch)) {
        let j = i + 1;
        while (j < len && /[\w$]/.test(code[j])) j++;
        const word = code.slice(i, j);
        canRegex = prevChar !== "." && kwRe.test(word);
        prevChar = word[word.length - 1] || ch;
        i = j;
        continue;
      } else {
        canRegex = false;
        prevChar = ch;
      }
    }
    i++;
  }
  if (chunkStart < len) {
    out += replaceSegment(code.slice(chunkStart));
  }
  return out;
}

function extractSetCookieEntries(headers, fallbackUrl) {
  const results = [];
  let rawCookies = [];
  try {
    if (typeof headers.getSetCookie === "function") {
      rawCookies = headers.getSetCookie() || [];
    }
  } catch {}
  if (rawCookies.length === 0) {
    const single = headers.get("set-cookie");
    if (single) rawCookies = [single];
  }
  let baseDomain = "";
  try {
    baseDomain = new URL(fallbackUrl).hostname.toLowerCase();
  } catch {}

  for (const raw of rawCookies) {
    if (!raw) continue;
    const parts = raw.split(";");
    const first = (parts[0] || "").trim();
    const eqIdx = first.indexOf("=");
    if (eqIdx <= 0) continue;
    const name = first.slice(0, eqIdx).trim();
    const value = first.slice(eqIdx + 1).trim();
    if (!name) continue;

    let domain = baseDomain;
    let hostOnly = true;
    let path = "/";
    let httpOnly = false;
    let expiresAt = null;

    for (let i = 1; i < parts.length; i++) {
      const attr = parts[i].trim();
      if (!attr) continue;
      const attrEq = attr.indexOf("=");
      const attrName = (attrEq === -1 ? attr : attr.slice(0, attrEq)).trim().toLowerCase();
      const attrVal = attrEq === -1 ? "" : attr.slice(attrEq + 1).trim();
      if (attrName === "domain" && attrVal) {
        domain = attrVal.replace(/^\.+/, "").toLowerCase();
        hostOnly = false;
      } else if (attrName === "path" && attrVal) {
        path = attrVal.startsWith("/") ? attrVal : "/";
      } else if (attrName === "httponly") {
        httpOnly = true;
      } else if (attrName === "max-age" && attrVal !== "") {
        const secs = Number(attrVal);
        if (!Number.isNaN(secs)) {
          expiresAt = secs <= 0 ? 0 : Date.now() + secs * 1000;
        }
      } else if (attrName === "expires" && attrVal && expiresAt === null) {
        const ts = Date.parse(attrVal);
        if (!Number.isNaN(ts)) {
          expiresAt = ts;
        }
      }
    }
    if (!domain) continue;
    results.push({ name, value, domain, hostOnly, path, httpOnly, expiresAt });
  }
  return results;
}

function buildSpaProxyRuntimeScript(finalUrl, proxyPrefix, moduleProxyPrefix, syncUrlJson, initialCookiesJson = "[]") {
  return `
  <script>
    (function() {
      var VIRTUAL_URL = ${JSON.stringify(finalUrl)};
      var PROXY_PREFIX = ${JSON.stringify(proxyPrefix)};
      var MODULE_PROXY_PREFIX = ${JSON.stringify(moduleProxyPrefix)};
      var realTop = window.parent;
      var hasAboardHost = false;
      var isPortalFrame = false;
      var tabRootWin = null;
      try {
        var walkWin = window;
        for (var wd = 0; wd < 10; wd++) {
          if (!walkWin.parent || walkWin.parent === walkWin) break;
          try {
            if (walkWin.parent.__ABOARD_HOST__) {
              realTop = walkWin.parent;
              hasAboardHost = true;
              isPortalFrame = wd === 0;
              break;
            }
          } catch(walkErr) {
            break;
          }
          walkWin = walkWin.parent;
        }
        if (!hasAboardHost && window.parent === window.top && window.parent !== window) {
          realTop = window.parent;
          isPortalFrame = true;
        }
      } catch(e) {
        realTop = window.parent;
        isPortalFrame = false;
      }

      if (isPortalFrame) {
        window.__ABOARD_TAB_ROOT__ = true;
        tabRootWin = window;
      } else {
        try {
          var rw = window;
          var lastSafeWin = window;
          for (var rd = 0; rd < 10; rd++) {
            if (!rw.__ABOARD_HOST__) lastSafeWin = rw;
            if (rw.__ABOARD_TAB_ROOT__) {
              tabRootWin = rw;
              break;
            }
            if (!rw.parent || rw.parent === rw) break;
            try {
              if (rw.parent.__ABOARD_HOST__) break;
            } catch(pe) {
              break;
            }
            rw = rw.parent;
          }
          if (!tabRootWin) tabRootWin = lastSafeWin;
        } catch(re) {
          tabRootWin = window;
        }
      }

      window.__ABOARD_TAB_ROOT_WIN__ = tabRootWin || window;
      window.__ABOARD_VIRTUAL_URL__ = VIRTUAL_URL;

      var targetObj = new URL(VIRTUAL_URL);
      var proxyOrigin = window.location.origin;

      var nativeReplaceState = window.history.replaceState.bind(window.history);
      var nativePushState = window.history.pushState.bind(window.history);

      try {
        var desiredRel = targetObj.pathname + targetObj.search + targetObj.hash;
        if ((window.location.pathname + window.location.search + window.location.hash) !== desiredRel) {
          nativeReplaceState(window.history.state, "", proxyOrigin + desiredRel);
        }
      } catch(e) {}

      try {
        window.onbeforeunload = null;
      } catch(e) {}

      try {
        if (navigator.serviceWorker && navigator.serviceWorker.register) {
          navigator.serviceWorker.register = function() {
            return Promise.reject(new Error("ServiceWorker disabled in proxy"));
          };
        }
      } catch(e) {}

      function getVirtualUrlObj() {
        try {
          return new URL(window.__ABOARD_VIRTUAL_URL__ || VIRTUAL_URL);
        } catch(e) {
          return targetObj;
        }
      }

      function isAlreadyProxiedPath(pathname) {
        return (
          pathname === "/api/proxy" ||
          pathname === "/proxy" ||
          pathname.indexOf("/api/m/") === 0 ||
          pathname.indexOf("/m/") === 0 ||
          pathname.indexOf("/api/youtube/") === 0 ||
          pathname.indexOf("/youtube/") === 0 ||
          pathname.indexOf("/api/google-") === 0 ||
          pathname.indexOf("/google-") === 0 ||
          pathname.indexOf("/api/ai-mode") === 0 ||
          pathname === "/ai-mode"
        );
      }

      function resolveVirtualTarget(rawUrl) {
        var cur = getVirtualUrlObj();
        var str = String(rawUrl || "").trim();
        if (!str) return null;
        if (/^(data:|blob:|javascript:|mailto:|tel:|about:|ws:|wss:|#)/i.test(str)) return null;
        if (str.indexOf("/api/proxy?url=") !== -1 || str.indexOf("/proxy?url=") !== -1) return null;
        if (str.indexOf("/api/m/http") !== -1 || str.indexOf("/m/http") !== -1) return null;
        var resolved = new URL(str, cur.toString());
        if (resolved.origin === proxyOrigin) {
          if (isAlreadyProxiedPath(resolved.pathname)) return null;
          resolved = new URL(resolved.pathname + resolved.search + resolved.hash, cur.origin);
        }
        if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
        if (
          resolved.hostname === "challenges.cloudflare.com" ||
          resolved.hostname === "hcaptcha.com" ||
          resolved.hostname.slice(-13) === ".hcaptcha.com" ||
          resolved.hostname === "recaptcha.net" ||
          resolved.hostname === "www.recaptcha.net" ||
          (resolved.hostname === "www.google.com" && resolved.pathname.indexOf("/recaptcha") === 0)
        ) {
          return null;
        }
        return resolved;
      }

      function toProxiedUrl(rawUrl, forModule) {
        try {
          var resolved = resolveVirtualTarget(rawUrl);
          if (!resolved) return rawUrl;
          if (forModule) {
            var proto = resolved.protocol.slice(0, -1);
            var modBase = MODULE_PROXY_PREFIX.indexOf("http") === 0 ? MODULE_PROXY_PREFIX : (proxyOrigin + MODULE_PROXY_PREFIX);
            return modBase + proto + "/" + resolved.host + resolved.pathname + resolved.search + resolved.hash;
          }
          var pfx = PROXY_PREFIX.indexOf("http") === 0 ? PROXY_PREFIX : (proxyOrigin + PROXY_PREFIX);
          return pfx + encodeURIComponent(resolved.toString());
        } catch(e) {
          return rawUrl;
        }
      }

      function wrapHistory(nativeFn) {
        return function(state, title, url) {
          if (url === undefined || url === null || url === "") {
            return nativeFn(state, title, url);
          }
          try {
            var cur = getVirtualUrlObj();
            var resolved = new URL(String(url), cur.toString());
            if (resolved.origin === proxyOrigin && !isAlreadyProxiedPath(resolved.pathname)) {
              resolved = new URL(resolved.pathname + resolved.search + resolved.hash, cur.origin);
            }
            window.__ABOARD_VIRTUAL_URL__ = resolved.toString();
            var baseEl = document.querySelector("base");
            if (baseEl) baseEl.setAttribute("href", window.__ABOARD_VIRTUAL_URL__);
            if (isPortalFrame) {
              try {
                realTop.postMessage({ type: "IFRAME_URL_SYNC", url: window.__ABOARD_VIRTUAL_URL__ }, "*");
              } catch(e) {}
            }
            return nativeFn(state, title, proxyOrigin + resolved.pathname + resolved.search + resolved.hash);
          } catch(err) {
            return nativeFn(state, title, url);
          }
        };
      }

      try {
        window.history.pushState = wrapHistory(nativePushState);
        window.history.replaceState = wrapHistory(nativeReplaceState);
      } catch(e) {}

      var redirectedUrl = ${syncUrlJson};
      if (redirectedUrl && isPortalFrame) {
        try {
          realTop.postMessage({ type: "IFRAME_URL_SYNC", url: redirectedUrl }, "*");
        } catch(e) {}
      }

      var COOKIE_STORAGE_KEY = "__aboard_cookie_jar_v1__";
      var cookieJar = [];
      try {
        if (hasAboardHost && realTop && Array.isArray(realTop.__ABOARD_COOKIE_JAR__)) {
          cookieJar = realTop.__ABOARD_COOKIE_JAR__;
        } else if (typeof sessionStorage !== "undefined") {
          var savedJar = sessionStorage.getItem(COOKIE_STORAGE_KEY);
          if (savedJar) {
            var parsedJar = JSON.parse(savedJar);
            if (Array.isArray(parsedJar)) cookieJar = parsedJar;
          }
        }
      } catch(e) {}

      function saveCookieJar() {
        var now = Date.now();
        cookieJar = cookieJar.filter(function(c) {
          return c && c.name && (c.expiresAt === null || c.expiresAt === undefined || c.expiresAt > now);
        });
        try {
          if (hasAboardHost && realTop) realTop.__ABOARD_COOKIE_JAR__ = cookieJar;
        } catch(e) {}
        try {
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(cookieJar));
          }
        } catch(e) {}
      }

      function domainMatchesCookie(host, cookie) {
        if (!host || !cookie || !cookie.domain) return false;
        var h = host.toLowerCase();
        var d = cookie.domain.toLowerCase();
        if (cookie.hostOnly) return h === d;
        return h === d || (h.length > d.length && h.slice(-(d.length + 1)) === "." + d);
      }

      function pathMatchesCookie(reqPath, cookiePath) {
        var rp = reqPath || "/";
        var cp = cookiePath || "/";
        if (cp === "/" || rp === cp) return true;
        if (rp.indexOf(cp) !== 0) return false;
        return cp.charAt(cp.length - 1) === "/" || rp.charAt(cp.length) === "/";
      }

      function upsertCookie(entry) {
        if (!entry || !entry.name || !entry.domain) return;
        var now = Date.now();
        cookieJar = cookieJar.filter(function(c) {
          return !(c.name === entry.name && c.domain === entry.domain && c.path === entry.path);
        });
        if (entry.expiresAt === null || entry.expiresAt === undefined || entry.expiresAt > now) {
          cookieJar.push(entry);
        }
      }

      function ingestCookieList(list) {
        if (!Array.isArray(list) || list.length === 0) return;
        for (var i = 0; i < list.length; i++) {
          upsertCookie(list[i]);
        }
        saveCookieJar();
      }

      function getCookieHeaderForUrl(urlObj, includeHttpOnly) {
        if (!urlObj) return "";
        var now = Date.now();
        var host = (urlObj.hostname || "").toLowerCase();
        var reqPath = urlObj.pathname || "/";
        var matched = [];
        for (var i = 0; i < cookieJar.length; i++) {
          var c = cookieJar[i];
          if (!c || !c.name) continue;
          if (c.expiresAt !== null && c.expiresAt !== undefined && c.expiresAt <= now) continue;
          if (!includeHttpOnly && c.httpOnly) continue;
          if (domainMatchesCookie(host, c) && pathMatchesCookie(reqPath, c.path)) {
            matched.push(c);
          }
        }
        matched.sort(function(a, b) {
          return (b.path || "/").length - (a.path || "/").length;
        });
        return matched.map(function(c) { return c.name + "=" + c.value; }).join("; ");
      }

      try {
        ingestCookieList(${initialCookiesJson});
      } catch(e) {}

      try {
        if (typeof Document !== "undefined" && Document.prototype) {
          var cookieDesc = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
          if (cookieDesc && cookieDesc.configurable) {
            Object.defineProperty(Document.prototype, "cookie", {
              configurable: true,
              enumerable: cookieDesc.enumerable,
              get: function() {
                return getCookieHeaderForUrl(getVirtualUrlObj(), false);
              },
              set: function(rawCookieStr) {
                try {
                  var curUrl = getVirtualUrlObj();
                  var parts = String(rawCookieStr || "").split(";");
                  var first = (parts[0] || "").trim();
                  var eq = first.indexOf("=");
                  if (eq <= 0) return;
                  var name = first.slice(0, eq).trim();
                  var value = first.slice(eq + 1).trim();
                  if (!name) return;
                  var domain = curUrl.hostname.toLowerCase();
                  var hostOnly = true;
                  var path = "/";
                  var expiresAt = null;
                  for (var i = 1; i < parts.length; i++) {
                    var attr = parts[i].trim();
                    if (!attr) continue;
                    var aeq = attr.indexOf("=");
                    var an = (aeq === -1 ? attr : attr.slice(0, aeq)).trim().toLowerCase();
                    var av = aeq === -1 ? "" : attr.slice(aeq + 1).trim();
                    if (an === "domain" && av) {
                      domain = av.replace(/^\\.+/, "").toLowerCase();
                      hostOnly = false;
                    } else if (an === "path" && av) {
                      path = av.charAt(0) === "/" ? av : "/";
                    } else if (an === "max-age" && av !== "") {
                      var secs = Number(av);
                      if (!isNaN(secs)) expiresAt = secs <= 0 ? 0 : Date.now() + secs * 1000;
                    } else if (an === "expires" && av && expiresAt === null) {
                      var ts = Date.parse(av);
                      if (!isNaN(ts)) expiresAt = ts;
                    }
                  }
                  upsertCookie({
                    name: name,
                    value: value,
                    domain: domain,
                    hostOnly: hostOnly,
                    path: path,
                    httpOnly: false,
                    expiresAt: expiresAt
                  });
                  saveCookieJar();
                } catch(e) {}
              }
            });
          }
        }
      } catch(e) {}

      // Hook Document.prototype.referrer so nested iframes see their parent virtual URL (not proxyOrigin)
      try {
        if (typeof Document !== "undefined" && Document.prototype) {
          var refDesc = Object.getOwnPropertyDescriptor(Document.prototype, "referrer");
          if (refDesc && refDesc.get && refDesc.configurable) {
            Object.defineProperty(Document.prototype, "referrer", {
              configurable: true,
              enumerable: refDesc.enumerable,
              get: function() {
                var nativeRef = "";
                try { nativeRef = refDesc.get.call(this) || ""; } catch(re) {}
                try {
                  if (!isPortalFrame && window.parent && window.parent !== window) {
                    var parentVirt = window.parent.__ABOARD_VIRTUAL_URL__;
                    if (parentVirt && (!nativeRef || nativeRef.indexOf(proxyOrigin) === 0)) {
                      return parentVirt;
                    }
                  }
                  if (nativeRef && nativeRef.indexOf(proxyOrigin) === 0) {
                    return unwrapProxiedUrl(nativeRef) === nativeRef ? "" : unwrapProxiedUrl(nativeRef);
                  }
                } catch(e) {}
                return nativeRef;
              }
            });
          }
        }
      } catch(e) {}

      // Hook MessageEvent.prototype.origin & Window.prototype.postMessage for cross-frame virtual origin checks
      try {
        if (typeof MessageEvent !== "undefined" && MessageEvent.prototype) {
          var msgOriginDesc = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "origin");
          if (msgOriginDesc && msgOriginDesc.get && msgOriginDesc.configurable) {
            Object.defineProperty(MessageEvent.prototype, "origin", {
              configurable: true,
              enumerable: msgOriginDesc.enumerable,
              get: function() {
                var realOrigin = msgOriginDesc.get.call(this);
                try {
                  if (
                    realOrigin === proxyOrigin &&
                    this.source &&
                    this.source !== window &&
                    !this.source.__ABOARD_HOST__ &&
                    this.source.__ABOARD_VIRTUAL_URL__
                  ) {
                    return new URL(this.source.__ABOARD_VIRTUAL_URL__).origin;
                  }
                } catch(e) {}
                return realOrigin;
              }
            });
          }
        }
      } catch(e) {}

      try {
        var pmHost =
          typeof Window !== "undefined" && Window.prototype && Object.getOwnPropertyDescriptor(Window.prototype, "postMessage")
            ? Window.prototype
            : window;
        var pmDesc = Object.getOwnPropertyDescriptor(pmHost, "postMessage");
        if (pmDesc && typeof pmDesc.value === "function" && (pmDesc.writable || pmDesc.configurable)) {
          var nativePostMessage = pmDesc.value;
          var wrappedPostMessage = function(message, targetOriginOrOpts, transfer) {
            try {
              var virt = this && this.__ABOARD_VIRTUAL_URL__;
              if (virt) {
                var virtOrigin = new URL(virt).origin;
                if (typeof targetOriginOrOpts === "string" && targetOriginOrOpts !== "*" && targetOriginOrOpts !== "/") {
                  var wantOrigin = new URL(targetOriginOrOpts, virt).origin;
                  if (wantOrigin === virtOrigin && wantOrigin !== proxyOrigin) {
                    if (arguments.length >= 3 && transfer !== undefined) {
                      return nativePostMessage.call(this, message, proxyOrigin, transfer);
                    }
                    return nativePostMessage.call(this, message, proxyOrigin);
                  }
                } else if (
                  targetOriginOrOpts &&
                  typeof targetOriginOrOpts === "object" &&
                  typeof targetOriginOrOpts.targetOrigin === "string"
                ) {
                  var toStr = targetOriginOrOpts.targetOrigin;
                  if (toStr !== "*" && toStr !== "/") {
                    var wantOptOrigin = new URL(toStr, virt).origin;
                    if (wantOptOrigin === virtOrigin && wantOptOrigin !== proxyOrigin) {
                      var nextOpts = Object.assign({}, targetOriginOrOpts, { targetOrigin: proxyOrigin });
                      return nativePostMessage.call(this, message, nextOpts);
                    }
                  }
                }
              }
            } catch(e) {}
            if (arguments.length <= 1) return nativePostMessage.call(this, message);
            if (arguments.length === 2 || transfer === undefined) {
              return nativePostMessage.call(this, message, targetOriginOrOpts);
            }
            return nativePostMessage.call(this, message, targetOriginOrOpts, transfer);
          };
          if (pmDesc.configurable) {
            Object.defineProperty(pmHost, "postMessage", {
              configurable: true,
              enumerable: pmDesc.enumerable,
              writable: true,
              value: wrappedPostMessage
            });
          } else {
            pmHost.postMessage = wrappedPostMessage;
          }
        }
      } catch(e) {}

      if (typeof window.fetch === "function") {
        var nativeFetch = window.fetch.bind(window);
        window.fetch = function(input, init) {
          try {
            var rawUrl = typeof input === "string" ? input : (input && typeof input.url === "string" ? input.url : (input instanceof URL ? input.toString() : ""));
            var isNoCors = (init && init.mode === "no-cors") || (typeof Request !== "undefined" && input instanceof Request && input.mode === "no-cors");
            if (rawUrl) {
              var resolved = resolveVirtualTarget(rawUrl);
              if (resolved) {
                var wasSameOrRelative =
                  rawUrl.indexOf("http://") !== 0 &&
                  rawUrl.indexOf("https://") !== 0 ||
                  rawUrl.indexOf(proxyOrigin) === 0;
                if (!isNoCors || wasSameOrRelative) {
                  var proxied = toProxiedUrl(rawUrl, false);
                  var cookieStr = getCookieHeaderForUrl(resolved, true);
                  var fetchPromise;
                  if (typeof input === "string" || input instanceof URL) {
                    if (cookieStr) {
                      var nextInit = init ? Object.assign({}, init) : {};
                      var hdrs = new Headers(nextInit.headers || undefined);
                      if (!hdrs.has("X-Aboard-Cookie")) hdrs.set("X-Aboard-Cookie", cookieStr);
                      nextInit.headers = hdrs;
                      fetchPromise = nativeFetch(proxied, nextInit);
                    } else {
                      fetchPromise = nativeFetch(proxied, init);
                    }
                  } else if (typeof Request !== "undefined" && input instanceof Request) {
                    var clonedReq = new Request(proxied, input);
                    if (cookieStr) {
                      var reqHdrs = new Headers((init && init.headers) || clonedReq.headers || undefined);
                      if (!reqHdrs.has("X-Aboard-Cookie")) reqHdrs.set("X-Aboard-Cookie", cookieStr);
                      var reqInit = init ? Object.assign({}, init, { headers: reqHdrs }) : { headers: reqHdrs };
                      fetchPromise = nativeFetch(clonedReq, reqInit);
                    } else {
                      fetchPromise = nativeFetch(clonedReq, init);
                    }
                  }
                  if (fetchPromise) {
                    return fetchPromise.then(function(resp) {
                      try {
                        var scHdr = resp && resp.headers && resp.headers.get ? resp.headers.get("X-Aboard-Set-Cookie") : null;
                        if (scHdr) ingestCookieList(JSON.parse(scHdr));
                      } catch(ce) {}
                      return resp;
                    });
                  }
                }
              }
            }
          } catch(e) {}
          return nativeFetch(input, init);
        };
      }

      if (typeof XMLHttpRequest !== "undefined" && XMLHttpRequest.prototype && XMLHttpRequest.prototype.open) {
        var nativeXhrOpen = XMLHttpRequest.prototype.open;
        var nativeXhrSend = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function(method, url) {
          try {
            var rawXhrUrl = typeof url === "string" ? url : (url && typeof url.toString === "function" ? url.toString() : "");
            if (rawXhrUrl) {
              this.__aboardResolvedTarget = resolveVirtualTarget(rawXhrUrl);
              arguments[1] = toProxiedUrl(rawXhrUrl, false);
            }
          } catch(e) {}
          return nativeXhrOpen.apply(this, arguments);
        };
        if (nativeXhrSend) {
          XMLHttpRequest.prototype.send = function() {
            try {
              var xhr = this;
              if (xhr.__aboardResolvedTarget) {
                var cookieStr = getCookieHeaderForUrl(xhr.__aboardResolvedTarget, true);
                if (cookieStr) {
                  try { xhr.setRequestHeader("X-Aboard-Cookie", cookieStr); } catch(he) {}
                }
                xhr.addEventListener("readystatechange", function() {
                  if (xhr.readyState >= 2 && !xhr.__aboardCookiesRead) {
                    xhr.__aboardCookiesRead = true;
                    try {
                      var scHdr = xhr.getResponseHeader("X-Aboard-Set-Cookie");
                      if (scHdr) ingestCookieList(JSON.parse(scHdr));
                    } catch(ce) {}
                  }
                });
              }
            } catch(e) {}
            return nativeXhrSend.apply(this, arguments);
          };
        }
      }

      function unwrapProxiedUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
        try {
          var u = new URL(rawUrl, proxyOrigin);
          if (u.origin === proxyOrigin) {
            if (u.pathname === "/api/proxy" || u.pathname === "/proxy") {
              var target = u.searchParams.get("url");
              if (target && /^https?:/i.test(target)) return target;
            }
            var mPrefix = u.pathname.indexOf("/api/m/") === 0 ? "/api/m/" : (u.pathname.indexOf("/m/") === 0 ? "/m/" : "");
            if (mPrefix) {
              var rest = u.pathname.slice(mPrefix.length);
              var sl = rest.indexOf("/");
              if (sl > 0) {
                var proto = rest.slice(0, sl).toLowerCase();
                if (proto === "http" || proto === "https") {
                  return proto + "://" + rest.slice(sl + 1) + u.search + u.hash;
                }
              }
            }
          }
        } catch(e) {}
        return rawUrl;
      }

      function patchUrlProp(Proto, propName, shouldRewriteFn, unwrapOnGet) {
        if (!Proto) return;
        var desc = Object.getOwnPropertyDescriptor(Proto, propName);
        if (!desc || !desc.set || !desc.get || !desc.configurable) return;
        Object.defineProperty(Proto, propName, {
          configurable: true,
          enumerable: desc.enumerable,
          get: function() {
            var raw = desc.get.call(this);
            return unwrapOnGet ? unwrapProxiedUrl(raw) : raw;
          },
          set: function(val) {
            try {
              var nextVal = shouldRewriteFn(this, val);
              return desc.set.call(this, nextVal);
            } catch(e) {
              return desc.set.call(this, val);
            }
          }
        });
      }

      function rewriteRuntimeSrcset(rawSrcset) {
        if (!rawSrcset || typeof rawSrcset !== "string") return rawSrcset;
        var sentinel = "\\u0000SRCSET_SPLIT\\u0000";
        return rawSrcset
          .replace(/(\\s+\\d+(?:\\.\\d+)?[wx])\\s*,\\s*/gi, "$1" + sentinel)
          .replace(/,\\s+/g, sentinel)
          .split(sentinel)
          .map(function(part) {
            var trimmed = part.trim();
            if (!trimmed) return "";
            var sp = trimmed.search(/\\s/);
            var u = sp === -1 ? trimmed : trimmed.slice(0, sp);
            var d = sp === -1 ? "" : trimmed.slice(sp);
            if (!u || /^(data:|blob:|javascript:|#)/i.test(u) || u.indexOf("/proxy?url=") !== -1) return trimmed;
            return toProxiedUrl(u, false) + d;
          })
          .filter(Boolean)
          .join(", ");
      }

      function isProxyLinkRel(relStr) {
        var rel = String(relStr || "").toLowerCase();
        return (
          rel.indexOf("stylesheet") !== -1 ||
          rel.indexOf("preload") !== -1 ||
          rel.indexOf("prefetch") !== -1 ||
          rel.indexOf("icon") !== -1 ||
          rel.indexOf("manifest") !== -1
        );
      }

      patchUrlProp(typeof HTMLScriptElement !== "undefined" ? HTMLScriptElement.prototype : null, "src", function(el, val) {
        if (!val) return val;
        var isMod = String(el.type || "").toLowerCase() === "module";
        return toProxiedUrl(val, isMod);
      }, true);

      patchUrlProp(typeof HTMLIFrameElement !== "undefined" ? HTMLIFrameElement.prototype : null, "src", function(el, val) {
        if (!val) return val;
        return toProxiedUrl(val, false);
      }, true);

      patchUrlProp(typeof HTMLImageElement !== "undefined" ? HTMLImageElement.prototype : null, "src", function(el, val) {
        if (!val) return val;
        return toProxiedUrl(val, false);
      });

      patchUrlProp(typeof HTMLImageElement !== "undefined" ? HTMLImageElement.prototype : null, "srcset", function(el, val) {
        if (!val) return val;
        return rewriteRuntimeSrcset(val);
      });

      patchUrlProp(typeof HTMLSourceElement !== "undefined" ? HTMLSourceElement.prototype : null, "src", function(el, val) {
        if (!val) return val;
        return toProxiedUrl(val, false);
      });

      patchUrlProp(typeof HTMLSourceElement !== "undefined" ? HTMLSourceElement.prototype : null, "srcset", function(el, val) {
        if (!val) return val;
        return rewriteRuntimeSrcset(val);
      });

      patchUrlProp(typeof HTMLLinkElement !== "undefined" ? HTMLLinkElement.prototype : null, "href", function(el, val) {
        if (!val) return val;
        var rel = String(el.rel || "").toLowerCase();
        if (isProxyLinkRel(rel)) {
          return toProxiedUrl(val, rel.indexOf("modulepreload") !== -1);
        }
        return val;
      });

      patchUrlProp(typeof HTMLLinkElement !== "undefined" ? HTMLLinkElement.prototype : null, "rel", function(el, val) {
        try {
          var rel = String(val || "").toLowerCase();
          var curHref = el.getAttribute("href");
          if (curHref && isProxyLinkRel(rel) && curHref.indexOf("/proxy?url=") === -1 && curHref.indexOf("/api/m/") === -1 && curHref.indexOf("/m/") === -1) {
            el.setAttribute("href", toProxiedUrl(curHref, rel.indexOf("modulepreload") !== -1));
          }
        } catch(e) {}
        return val;
      });

      if (typeof Element !== "undefined" && Element.prototype && Element.prototype.setAttribute) {
        var nativeSetAttr = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function(name, value) {
          try {
            var attrLower = String(name || "").toLowerCase();
            var tag = this.tagName;
            if (attrLower === "integrity" && (tag === "SCRIPT" || tag === "LINK")) {
              return;
            }
            if (attrLower === "src" && value) {
              if (tag === "SCRIPT") {
                var isMod = String(this.getAttribute("type") || this.type || "").toLowerCase() === "module";
                value = toProxiedUrl(value, isMod);
              } else if (tag === "IFRAME" || tag === "IMG" || tag === "SOURCE" || tag === "VIDEO" || tag === "AUDIO") {
                value = toProxiedUrl(value, false);
              }
            } else if (attrLower === "poster" && value && tag === "VIDEO") {
              value = toProxiedUrl(value, false);
            } else if (attrLower === "srcset" && value && (tag === "IMG" || tag === "SOURCE")) {
              value = rewriteRuntimeSrcset(value);
            } else if (attrLower === "imagesrcset" && value && tag === "LINK") {
              value = rewriteRuntimeSrcset(value);
            } else if (attrLower === "href" && value && tag === "LINK") {
              var rel = String(this.getAttribute("rel") || this.rel || "").toLowerCase();
              if (isProxyLinkRel(rel)) {
                value = toProxiedUrl(value, rel.indexOf("modulepreload") !== -1);
              }
            } else if (attrLower === "rel" && value && tag === "LINK") {
              var curHrefAttr = this.getAttribute("href");
              if (curHrefAttr && isProxyLinkRel(value) && curHrefAttr.indexOf("/proxy?url=") === -1 && curHrefAttr.indexOf("/api/m/") === -1 && curHrefAttr.indexOf("/m/") === -1) {
                nativeSetAttr.call(this, "href", toProxiedUrl(curHrefAttr, String(value).toLowerCase().indexOf("modulepreload") !== -1));
              }
            }
          } catch(e) {}
          return nativeSetAttr.call(this, name, value);
        };
      }

      function extractCleanUrl(rawUrl) {
        if (!rawUrl) return rawUrl;
        try {
          var parsed = new URL(rawUrl, window.__ABOARD_VIRTUAL_URL__ || document.baseURI || window.location.href);
          if (parsed.origin === proxyOrigin && !isAlreadyProxiedPath(parsed.pathname)) {
            parsed = new URL(parsed.pathname + parsed.search + parsed.hash, getVirtualUrlObj().origin);
          }
          if (parsed.pathname === "/url" || parsed.pathname.endsWith("/url")) {
            var target = parsed.searchParams.get("q") || parsed.searchParams.get("url");
            if (target && /^https?:/i.test(target)) return target;
          }
          if (parsed.pathname === "/l/" || parsed.pathname === "/l") {
            var uddg = parsed.searchParams.get("uddg");
            if (uddg && /^https?:/i.test(uddg)) return decodeURIComponent(uddg);
          }
          if (parsed.hostname.indexOf("bing.com") !== -1 && parsed.pathname.indexOf("/ck/a") !== -1) {
            var u = parsed.searchParams.get("u");
            if (u && u.indexOf("a1") === 0) {
              var b64 = u.slice(2).replace(/-/g, "+").replace(/_/g, "/");
              while (b64.length % 4) b64 += "=";
              var bin = atob(b64);
              var bytes = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              var decoded = new TextDecoder().decode(bytes);
              if (/^https?:/i.test(decoded)) return decoded;
              if (decoded.indexOf("/") === 0) return "https://www.bing.com" + decoded;
            }
          }
          return parsed.toString();
        } catch(e) {}
        return rawUrl;
      }

      function navigateParent(cleanUrl) {
        if (!cleanUrl) return;
        try {
          var currentVirtual = getVirtualUrlObj().toString();
          if (isPortalFrame && cleanUrl !== currentVirtual) {
            realTop.postMessage({ type: "IFRAME_NAVIGATE", url: cleanUrl }, "*");
          } else {
            window.location.replace(toProxiedUrl(cleanUrl, false));
          }
        } catch(e) {}
      }

      window.addEventListener("click", function(e) {
        var anchor = null;
        if (e.composedPath) {
          var path = e.composedPath();
          for (var pi = 0; pi < path.length; pi++) {
            var node = path[pi];
            if (node && node.tagName === "A") { anchor = node; break; }
          }
        }
        if (!anchor) {
          var curr = e.target;
          while (curr && curr !== document && curr !== document.body) {
            if (curr.tagName === "A") { anchor = curr; break; }
            curr = curr.parentElement;
          }
        }
        if (anchor) {
          if (anchor.hasAttribute("download")) return;
          anchor.target = "_self";
          var rawHref = anchor.getAttribute("href");
          if (rawHref && rawHref.indexOf("javascript:") !== 0 && rawHref.indexOf("#") !== 0) {
            var cleanHref = extractCleanUrl(rawHref);
            if (cleanHref && /^https?:/i.test(cleanHref)) {
              navigateParent(cleanHref);
              e.preventDefault();
              e.stopPropagation();
              if (e.stopImmediatePropagation) e.stopImmediatePropagation();
              return false;
            }
          }
        }
      }, true);

      window.open = function(url) {
        if (url) {
          var clean = extractCleanUrl(url);
          if (clean && /^https?:/i.test(clean)) navigateParent(clean);
        }
        return null;
      };

      function resolveFormTarget(form) {
        var rawAction = form.getAttribute("action");
        var baseUri = window.__ABOARD_VIRTUAL_URL__ || document.baseURI || window.location.href;
        var targetUrlObj;
        if (rawAction && rawAction.trim() !== "") {
          targetUrlObj = new URL(rawAction, baseUri);
        } else {
          var cur = new URL(baseUri);
          targetUrlObj = new URL(cur.origin + cur.pathname);
        }
        if (targetUrlObj.origin === proxyOrigin && !isAlreadyProxiedPath(targetUrlObj.pathname)) {
          targetUrlObj = new URL(targetUrlObj.pathname + targetUrlObj.search + targetUrlObj.hash, getVirtualUrlObj().origin);
        }
        return targetUrlObj;
      }

      if (typeof HTMLFormElement !== "undefined" && HTMLFormElement.prototype && HTMLFormElement.prototype.submit) {
        var nativeFormSubmit = HTMLFormElement.prototype.submit;
        HTMLFormElement.prototype.submit = function() {
          try {
            var form = this;
            form.target = "_self";
            var method = String(form.method || "get").toLowerCase();
            var targetUrlObj = resolveFormTarget(form);
            var isDdgForm = method === "post" && /duckduckgo\\.com\\/(html|lite)/i.test(targetUrlObj.toString());
            if (method === "get" || isDdgForm) {
              var formData = new FormData(form);
              var seenKeys = {};
              formData.forEach(function(_, key) {
                if (key && !seenKeys[key]) { targetUrlObj.searchParams.delete(key); seenKeys[key] = true; }
              });
              formData.forEach(function(val, key) {
                if (key && typeof val === "string") targetUrlObj.searchParams.append(key, val);
              });
              targetUrlObj.searchParams.delete("igu");
              navigateParent(extractCleanUrl(targetUrlObj.toString()));
              return;
            }
            form.setAttribute("action", toProxiedUrl(targetUrlObj.toString(), false));
          } catch(err) {}
          return nativeFormSubmit.apply(this, arguments);
        };
      }

      window.addEventListener("submit", function(e) {
        if (e.defaultPrevented) return;
        var form = e.target;
        if (!form || form.tagName !== "FORM") return;
        form.target = "_self";
        var method = (form.method || "get").toLowerCase();
        var targetUrlObj;
        try {
          targetUrlObj = resolveFormTarget(form);
        } catch(err) {
          return;
        }

        var isDdgForm = method === "post" && /duckduckgo\\.com\\/(html|lite)/i.test(targetUrlObj.toString());
        if (method === "get" || isDdgForm) {
          try {
            var formData = new FormData(form);
            var seenKeys = {};
            formData.forEach(function(_, key) {
              if (key && !seenKeys[key]) {
                targetUrlObj.searchParams.delete(key);
                seenKeys[key] = true;
              }
            });
            formData.forEach(function(val, key) {
              if (key && typeof val === "string") {
                targetUrlObj.searchParams.append(key, val);
              }
            });
            targetUrlObj.searchParams.delete("igu");
            var cleanFullUrl = extractCleanUrl(targetUrlObj.toString());
            navigateParent(cleanFullUrl);
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            return false;
          } catch(err) {}
        } else {
          try {
            form.setAttribute("action", toProxiedUrl(targetUrlObj.toString(), false));
          } catch(err) {}
        }
      }, false);

      try {
        if (window.navigation && typeof window.navigation.addEventListener === "function") {
          window.navigation.addEventListener("navigate", function(e) {
            try {
              if (!e || !e.destination || !e.destination.url) return;
              if (e.destination.sameDocument) return;
              var destStr = String(e.destination.url);
              if (!destStr || destStr === "about:blank" || destStr.indexOf("javascript:") === 0) return;
              var destObj = new URL(destStr, window.location.href);
              if (destObj.origin === proxyOrigin && isAlreadyProxiedPath(destObj.pathname)) {
                return;
              }
              if (e.navigationType === "reload") {
                if (e.cancelable) {
                  e.preventDefault();
                  window.location.replace(toProxiedUrl(getVirtualUrlObj().toString(), false));
                }
                return;
              }
              if (destObj.origin === proxyOrigin) {
                destObj = new URL(destObj.pathname + destObj.search + destObj.hash, getVirtualUrlObj().origin);
              }
              if (destObj.protocol === "http:" || destObj.protocol === "https:") {
                if (e.cancelable) {
                  e.preventDefault();
                  navigateParent(extractCleanUrl(destObj.toString()));
                }
              }
            } catch(err) {}
          });
        }
      } catch(e) {}
    })();
  </script>`;
}

function rewriteProxyHtmlDocument(body, finalUrl, proxyPrefix, moduleProxyPrefix, runtimeScript) {
  const rewriteTagAttrUrl = (attrs, attrName, forModule = false) => {
    const regex = new RegExp(`(^|\\s)${attrName}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
    const match = attrs.match(regex);
    if (!match) return attrs;
    const rawVal = match[2] ?? match[3] ?? match[4] ?? "";
    if (
      !rawVal ||
      /^(data:|blob:|javascript:|mailto:|tel:|about:|#)/i.test(rawVal) ||
      rawVal.includes("/proxy?url=") ||
      rawVal.includes("/api/m/") ||
      rawVal.includes("/m/")
    ) {
      return attrs;
    }
    try {
      const parsed = new URL(decodeHtmlEntities(rawVal), finalUrl);
      if (
        parsed.hostname === "challenges.cloudflare.com" ||
        parsed.hostname === "hcaptcha.com" ||
        parsed.hostname.endsWith(".hcaptcha.com") ||
        parsed.hostname === "recaptcha.net" ||
        parsed.hostname === "www.recaptcha.net" ||
        (parsed.hostname === "www.google.com" && parsed.pathname.startsWith("/recaptcha"))
      ) {
        return attrs;
      }
      const abs = parsed.toString();
      const proxied = forModule
        ? toModuleProxyUrl(abs, moduleProxyPrefix) || `${proxyPrefix}${encodeURIComponent(abs)}`
        : `${proxyPrefix}${encodeURIComponent(abs)}`;
      return attrs.replace(regex, `$1${attrName}="${escapeHtml(proxied)}"`);
    } catch {
      return attrs;
    }
  };

  const rewriteNormalHtmlChunk = (chunk) => {
    let out = chunk.replace(/<meta[^>]*http-equiv=["']?(Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "");
    out = out.replace(/<base\b[^>]*>/gi, "");

    out = out.replace(/<link\b([^>]*)>/gi, (full, attrs) => {
      const relMatch = attrs.match(/(?:^|\s)rel=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const relVal = (relMatch ? (relMatch[1] ?? relMatch[2] ?? relMatch[3] ?? "") : "").toLowerCase();
      const isStylesheet = /\bstylesheet\b/.test(relVal);
      const isModulePreload = /\bmodulepreload\b/.test(relVal);
      const isPreloadOrPrefetch = /\b(?:preload|prefetch)\b/.test(relVal);
      const isIconOrManifest = /\b(?:icon|apple-touch-icon|mask-icon|manifest)\b/.test(relVal);
      if (!isStylesheet && !isModulePreload && !isPreloadOrPrefetch && !isIconOrManifest) {
        return full;
      }
      let nextAttrs = rewriteTagAttrUrl(attrs, "href", isModulePreload);
      const imgSsRegex = /(^|\s)(imagesrcset)=(?:"([^"]*)"|'([^']*)')/i;
      const imgSsMatch = nextAttrs.match(imgSsRegex);
      if (imgSsMatch) {
        const rawSs = imgSsMatch[3] ?? imgSsMatch[4] ?? "";
        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);
        nextAttrs = nextAttrs.replace(imgSsRegex, `$1${imgSsMatch[2]}="${escapeHtml(rewrittenSs)}"`);
      }
      nextAttrs = nextAttrs
        .replace(/(?:^|\s)integrity=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/(?:^|\s)nonce=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
      return `<link${nextAttrs}>`;
    });

    out = out.replace(/<iframe\b([^>]*)>/gi, (full, attrs) => {
      const nextAttrs = rewriteTagAttrUrl(attrs, "src", false);
      return `<iframe${nextAttrs}>`;
    });

    out = out.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
      let nextAttrs = rewriteTagAttrUrl(attrs, "src", false);
      const srcsetRegex = /(^|\s)(srcset)=(?:"([^"]*)"|'([^']*)')/i;
      const ssMatch = nextAttrs.match(srcsetRegex);
      if (ssMatch) {
        const rawSs = ssMatch[3] ?? ssMatch[4] ?? "";
        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);
        nextAttrs = nextAttrs.replace(srcsetRegex, `$1${ssMatch[2]}="${escapeHtml(rewrittenSs)}"`);
      }
      return `<img${nextAttrs}>`;
    });

    out = out.replace(/<source\b([^>]*)>/gi, (full, attrs) => {
      let nextAttrs = rewriteTagAttrUrl(attrs, "src", false);
      const srcsetRegex = /(^|\s)(srcset)=(?:"([^"]*)"|'([^']*)')/i;
      const ssMatch = nextAttrs.match(srcsetRegex);
      if (ssMatch) {
        const rawSs = ssMatch[3] ?? ssMatch[4] ?? "";
        const rewrittenSs = rewriteSrcsetAttr(rawSs, finalUrl, proxyPrefix);
        nextAttrs = nextAttrs.replace(srcsetRegex, `$1${ssMatch[2]}="${escapeHtml(rewrittenSs)}"`);
      }
      return `<source${nextAttrs}>`;
    });

    out = out.replace(/<video\b([^>]*)>/gi, (full, attrs) => {
      let nextAttrs = rewriteTagAttrUrl(attrs, "poster", false);
      nextAttrs = rewriteTagAttrUrl(nextAttrs, "src", false);
      return `<video${nextAttrs}>`;
    });

    return out;
  };

  const tokenRegex = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->)/gi;
  let result = "";
  let lastIdx = 0;
  let match;

  while ((match = tokenRegex.exec(body)) !== null) {
    if (match.index > lastIdx) {
      result += rewriteNormalHtmlChunk(body.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (/^<script\b/i.test(token)) {
      const openEnd = token.indexOf(">");
      if (openEnd !== -1) {
        const openTag = token.slice(0, openEnd + 1);
        const rest = token.slice(openEnd + 1);
        const mOpen = openTag.match(/^<script\b([\s\S]*)>$/i);
        if (mOpen) {
          let attrs = mOpen[1];
          const typeMatch = attrs.match(/(?:^|\s)type=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
          const typeVal = (typeMatch ? (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? "") : "").toLowerCase().trim();
          const isModule = typeVal === "module";
          const isJs = !typeVal || isModule || typeVal === "text/javascript" || typeVal === "application/javascript" || typeVal === "application/ecmascript";
          if (isJs && /(?:^|\s)src=/i.test(attrs)) {
            attrs = rewriteTagAttrUrl(attrs, "src", isModule);
          }
          attrs = attrs
            .replace(/(?:^|\s)integrity=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
            .replace(/(?:^|\s)nonce=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
          let finalRest = rest;
          if (isJs) {
            const closeIdx = rest.toLowerCase().lastIndexOf("</script>");
            if (closeIdx > 0) {
              const jsBody = rest.slice(0, closeIdx);
              const closeTag = rest.slice(closeIdx);
              const withModules = isModule
                ? rewriteEsModuleSpecifiers(jsBody, finalUrl, moduleProxyPrefix, true)
                : jsBody;
              finalRest = `${rewriteWindowTopRefs(withModules)}${closeTag}`;
            }
          }
          result += `<script${attrs}>${finalRest}`;
        } else {
          result += token;
        }
      } else {
        result += token;
      }
    } else if (/^<style\b/i.test(token)) {
      const openEnd = token.indexOf(">");
      const closeStart = token.toLowerCase().lastIndexOf("</style>");
      if (openEnd !== -1 && closeStart > openEnd) {
        const openTag = token.slice(0, openEnd + 1);
        const cssBody = token.slice(openEnd + 1, closeStart);
        const closeTag = token.slice(closeStart);
        result += `${openTag}${rewriteCssUrls(cssBody, finalUrl, proxyPrefix)}${closeTag}`;
      } else {
        result += token;
      }
    } else {
      result += token;
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < body.length) {
    result += rewriteNormalHtmlChunk(body.slice(lastIdx));
  }

  const baseTag = `<base href="${escapeHtml(finalUrl)}" target="_self">`;
  const injection = `\n${baseTag}\n${runtimeScript}\n`;

  if (/<head(?=[\s>])[^>]*>/i.test(result)) {
    result = result.replace(/<head(?=[\s>])[^>]*>/i, `$&${injection}`);
  } else if (/<html(?=[\s>])[^>]*>/i.test(result)) {
    result = result.replace(/<html(?=[\s>])[^>]*>/i, `$&<head>${injection}</head>`);
  } else {
    result = injection + result;
  }

  return result;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      const reqHdrs = request.headers.get("access-control-request-headers") || CORS_HEADERS["Access-Control-Allow-Headers"];
      return new Response(null, {
        status: 204,
        headers: {
          ...CORS_HEADERS,
          "Access-Control-Allow-Headers": reqHdrs,
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    const url = new URL(request.url);

    // Google AI Mode (Gemini API + Google Search Grounding)
    if (request.method === "POST" && (url.pathname === "/ai-mode" || url.pathname === "/api/ai-mode")) {
      try {
        const apiKey = env?.GEMINI_API_KEY;
        if (!apiKey) {
          return new Response(
            JSON.stringify({
              error: "Cloudflare Workers の環境変数 (GEMINI_API_KEY) が未設定のため、AI モードを利用できません。",
            }),
            {
              status: 503,
              headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
            }
          );
        }

        const body = await request.json();
        const hl = body?.hl === "en" ? "en" : "ja";
        const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
        const contents = rawMessages
          .filter((m) => m && typeof m.text === "string" && m.text.trim())
          .map((m) => ({
            role: m.role === "model" ? "model" : "user",
            parts: [{ text: m.text.trim() }],
          }));

        if (contents.length === 0) {
          return new Response(JSON.stringify({ error: "Query is required" }), {
            status: 400,
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          });
        }

        const systemText =
          hl === "en"
            ? "You are Google AI Mode. Give a fast, concise, well-structured answer in Markdown (brief summary and bullet points) grounded in up-to-date web search results."
            : "あなたは Google の AI モードです。最新のWeb検索結果をもとに、要点まとめと箇条書きを使った簡潔で分かりやすい日本語の Markdown 形式で素早く回答してください。";

        const geminiResp = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:streamGenerateContent?alt=sse",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
              "User-Agent": "aistudio-build",
            },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemText }] },
              contents,
              tools: [{ google_search: {} }],
              generationConfig: {
                thinkingConfig: { thinkingLevel: "LOW" },
              },
            }),
          }
        );

        if (!geminiResp.ok) {
          let errMsg = "AI モードの応答生成に失敗しました。";
          try {
            const errJson = await geminiResp.json();
            if (errJson?.error?.message) errMsg = errJson.error.message;
          } catch {}
          return new Response(JSON.stringify({ error: errMsg }), {
            status: geminiResp.status,
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          });
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder("utf-8");
        const upstreamBody = geminiResp.body;

        const sseStream = new ReadableStream({
          async start(controller) {
            const sources = [];
            const seen = new Set();
            let buffer = "";

            const emit = (obj) => {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
            };

            const processBlock = (lineText) => {
              const line = lineText.trim();
              if (!line.startsWith("data:")) return;
              const payload = line.slice(5).trim();
              if (!payload || payload === "[DONE]") return;
              try {
                const parsed = JSON.parse(payload);
                const candidate = parsed?.candidates?.[0];
                const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
                let textDelta = "";
                for (const p of parts) {
                  if (typeof p?.text === "string" && !p?.thought) {
                    textDelta += p.text;
                  }
                }
                if (textDelta) {
                  emit({ type: "chunk", text: textDelta });
                }
                const rawChunks = candidate?.groundingMetadata?.groundingChunks || [];
                for (const gc of rawChunks) {
                  const uri = gc?.web?.uri;
                  if (uri && /^https?:\/\//i.test(uri) && !seen.has(uri)) {
                    seen.add(uri);
                    sources.push({
                      title: gc?.web?.title || getDomainName(uri),
                      url: uri,
                    });
                  }
                }
              } catch {}
            };

            try {
              if (upstreamBody) {
                const reader = upstreamBody.getReader();
                while (true) {
                  const { value, done } = await reader.read();
                  if (done) break;
                  buffer += decoder.decode(value, { stream: true });
                  const lines = buffer.split(/\r?\n/);
                  buffer = lines.pop() || "";
                  for (const line of lines) processBlock(line);
                }
                if (buffer.trim()) processBlock(buffer);
              }
              emit({ type: "sources", sources: sources.slice(0, 12) });
              emit({ type: "done" });
            } catch (streamErr) {
              emit({ type: "error", error: streamErr?.message || "ストリーム処理に失敗しました。" });
            } finally {
              controller.close();
            }
          },
        });

        return new Response(sseStream, {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            ...CORS_HEADERS,
          },
        });
      } catch (err) {
        return new Response(
          JSON.stringify({
            error: err?.message || "AI モードの応答生成に失敗しました。",
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          }
        );
      }
    }

    // Google Autocomplete
    if (url.pathname === "/google-suggest" || url.pathname === "/api/google-suggest") {
      const q = (url.searchParams.get("q") || "").trim();
      const hl = (url.searchParams.get("hl") || "ja").trim();
      if (!q) {
        return new Response("[]", {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
      try {
        const resp = await fetch(
          `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(hl)}&q=${encodeURIComponent(q)}`,
          { headers: { "User-Agent": MODERN_CHROME_UA } }
        );
        const data = await resp.json();
        const suggestions = Array.isArray(data?.[1]) ? data[1].slice(0, 8) : [];
        return new Response(JSON.stringify(suggestions), {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      } catch {
        return new Response("[]", {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
    }

    // Google Image & Video Show More
    if (url.pathname === "/google-more" || url.pathname === "/api/google-more") {
      const q = (url.searchParams.get("q") || "").trim();
      const mode = (url.searchParams.get("mode") || "isch").trim();
      const hl = (url.searchParams.get("hl") || "ja").trim();
      const offset = Math.max(0, parseInt(url.searchParams.get("offset") || "0", 10) || 0);
      const continuation = (url.searchParams.get("continuation") || "").trim();
      if (!q) {
        return new Response(JSON.stringify({ items: [], hasMore: false }), {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
      if (mode === "isch") {
        let items = await fetchImageBatch(q, offset, hl);
        if (items.length === 0) {
          items = await fetchBingImages(q, offset, hl);
        }
        return new Response(
          JSON.stringify({
            items,
            nextOffset: offset + 40,
            hasMore: items.length > 0,
          }),
          {
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          }
        );
      }
      if (mode === "vid") {
        if (!continuation) {
          return new Response(JSON.stringify({ items: [], continuation: null, hasMore: false }), {
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          });
        }
        const vidData = await searchYoutubeVideos(q, hl, continuation);
        return new Response(
          JSON.stringify({
            items: vidData.videos,
            continuation: vidData.continuation,
            hasMore: Boolean(vidData.continuation && vidData.videos.length > 0),
          }),
          {
            headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
          }
        );
      }
      return new Response(JSON.stringify({ items: [], hasMore: false }), {
        headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
      });
    }

    // YouTube Search API (for GitHub Pages / remote clients)
    if (url.pathname === "/api/youtube/search" || url.pathname === "/youtube/search") {
      const q = (url.searchParams.get("q") || "").trim();
      const category = (url.searchParams.get("category") || "all").trim();
      const hl = (url.searchParams.get("hl") || "ja").trim();
      const continuation = (url.searchParams.get("continuation") || "").trim();
      const categoryQueries = {
        all: "人気 動画 日本",
        music: "音楽 MV",
        gaming: "ゲーム実況 人気",
        news: "最新 ニュース 日本",
        tech: "テクノロジー ガジェット レビュー",
        relax: "作業用BGM lofi",
      };
      const effectiveQuery = q || categoryQueries[category] || categoryQueries.all;
      const data = await searchYoutubeVideos(effectiveQuery, hl, continuation);
      return new Response(
        JSON.stringify({
          query: q,
          category,
          videos: data.videos,
          continuation: data.continuation,
        }),
        {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        }
      );
    }

    // YouTube Video Metadata & Related Videos API
    if (url.pathname === "/api/youtube/video" || url.pathname === "/youtube/video") {
      const id = (url.searchParams.get("id") || "").trim();
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return new Response(JSON.stringify({ error: "Invalid video ID" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
      try {
        const info = await fetchYoutubeVideoInfo(id);
        return new Response(JSON.stringify(info), {
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      } catch {
        return new Response(JSON.stringify({ error: "Failed to load video info" }), {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
    }

    // YouTube Ad-Free Streams API
    if (url.pathname === "/api/youtube/streams" || url.pathname === "/youtube/streams") {
      const id = (url.searchParams.get("id") || "").trim();
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return new Response(JSON.stringify({ ok: false, error: "Invalid video ID" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
        });
      }
      const result = await fetchYoutubeStreams(id);
      return new Response(JSON.stringify(result), {
        headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
      });
    }

    // YouTube Ad-Free Stream Proxy (Range streaming)
    if (url.pathname === "/api/youtube/stream" || url.pathname === "/youtube/stream") {
      const rawUrl = (url.searchParams.get("u") || "").trim();
      if (!rawUrl) {
        return new Response("Missing stream URL", { status: 400, headers: CORS_HEADERS });
      }
      let parsed;
      try {
        parsed = new URL(rawUrl);
      } catch {
        return new Response("Invalid stream URL", { status: 400, headers: CORS_HEADERS });
      }
      const host = parsed.hostname.toLowerCase();
      const isAllowed =
        parsed.protocol === "https:" &&
        (/(^|\.)googlevideo\.com$/i.test(host) || /(^|\.)youtube\.com$/i.test(host));
      if (!isAllowed) {
        return new Response("Forbidden stream host", { status: 403, headers: CORS_HEADERS });
      }

      try {
        const reqHeaders = {
          "User-Agent": ANDROID_VR_UA,
        };
        const range = request.headers.get("Range");
        if (range) reqHeaders["Range"] = range;

        const upstream = await fetch(parsed.toString(), {
          method: request.method === "HEAD" ? "HEAD" : "GET",
          headers: reqHeaders,
        });

        const outHeaders = new Headers(CORS_HEADERS);
        const ct = upstream.headers.get("content-type");
        if (ct) outHeaders.set("Content-Type", ct);
        const cl = upstream.headers.get("content-length");
        if (cl) outHeaders.set("Content-Length", cl);
        const cr = upstream.headers.get("content-range");
        if (cr) outHeaders.set("Content-Range", cr);
        outHeaders.set("Accept-Ranges", upstream.headers.get("accept-ranges") || "bytes");
        outHeaders.set("Cache-Control", "public, max-age=1800");

        return new Response(request.method === "HEAD" ? null : upstream.body, {
          status: upstream.status,
          headers: outHeaders,
        });
      } catch {
        return new Response("Stream proxy error", { status: 502, headers: CORS_HEADERS });
      }
    }

    // Path-preserving ES module & asset reverse proxy (/m/:proto/:host/* or /api/m/:proto/:host/*)
    if (url.pathname.startsWith("/m/") || url.pathname.startsWith("/api/m/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
      }
      const subPath = url.pathname.startsWith("/api/m/") ? url.pathname.slice(6) : url.pathname.slice(2);
      const m = subPath.match(/^\/(https?)\/([^/?#]+)([\s\S]*)$/i);
      if (!m) {
        return new Response("Invalid module proxy path", { status: 400, headers: CORS_HEADERS });
      }
      const proto = m[1].toLowerCase();
      const host = m[2];
      const rest = (m[3] || "/") + url.search;
      if (!/^[a-z0-9.-]+(?::\d+)?$/i.test(host) || isForbiddenProxyHost(host.split(":")[0])) {
        return new Response("Forbidden proxy host", { status: 403, headers: CORS_HEADERS });
      }
      const targetUrl = `${proto}://${host}${rest.startsWith("/") ? rest : "/" + rest}`;
      try {
        const reqHeaders = {
          "User-Agent": MODERN_CHROME_UA,
          Accept: request.headers.get("Accept") || "*/*",
          "Accept-Language": "ja,en-US;q=0.7,en;q=0.3",
          Referer: `${proto}://${host}/`,
        };
        const range = request.headers.get("Range");
        if (range) reqHeaders["Range"] = range;

        const upstream = await fetch(targetUrl, {
          method: request.method,
          headers: reqHeaders,
        });

        const outHeaders = new Headers();
        for (const [key, value] of upstream.headers.entries()) {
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
            lowerKey === "frame-ancestors" ||
            lowerKey === "content-encoding" ||
            lowerKey === "content-length"
          ) {
            continue;
          }
          outHeaders.set(key, value);
        }
        Object.entries(CORS_HEADERS).forEach(([k, v]) => outHeaders.set(k, v));
        outHeaders.set("Cross-Origin-Resource-Policy", "cross-origin");

        if (request.method === "HEAD") {
          return new Response(null, { status: upstream.status, headers: outHeaders });
        }
        const ct = upstream.headers.get("content-type") || "";
        if (ct.includes("text/css")) {
          const css = await upstream.text();
          return new Response(rewriteCssUrls(css, upstream.url || targetUrl, `${url.origin}/proxy?url=`), {
            status: upstream.status,
            headers: outHeaders,
          });
        }
        if (ct.includes("javascript") || ct.includes("ecmascript")) {
          const js = await upstream.text();
          return new Response(
            rewriteWindowTopRefs(rewriteEsModuleSpecifiers(js, upstream.url || targetUrl, `${url.origin}/m/`, false)),
            {
              status: upstream.status,
              headers: outHeaders,
            }
          );
        }
        return new Response(upstream.body, {
          status: upstream.status,
          headers: outHeaders,
        });
      } catch (err) {
        return new Response("Module proxy error: " + (err && err.message ? err.message : String(err)), {
          status: 502,
          headers: CORS_HEADERS,
        });
      }
    }

    // Main reverse proxy endpoint
    if (url.pathname === "/proxy" || url.pathname === "/api/proxy" || url.pathname === "/") {
      const targetUrl = url.searchParams.get("url");
      if (!targetUrl) {
        return new Response("Missing 'url' parameter. Example: /proxy?url=https://example.com", {
          status: 400,
          headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS_HEADERS },
        });
      }

      if (targetUrl.includes("about:blank") || targetUrl.trim().startsWith("about:") || targetUrl.trim().startsWith("chrome://")) {
        return new Response("<!DOCTYPE html><html><head><title>New Tab</title></head><body></body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS },
        });
      }

      try {
        let formattedUrl = targetUrl.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
          formattedUrl = "https://" + formattedUrl;
        }

        const parsedTarget = new URL(formattedUrl);
        if (isForbiddenProxyHost(parsedTarget.hostname)) {
          return new Response("Forbidden proxy host", { status: 403, headers: CORS_HEADERS });
        }

        const isGoogleMainHost = /^(www\.)?google\.[a-z.]+$/i.test(parsedTarget.hostname);

        // YouTube watch/short links -> privacy-enhanced embed
        if (request.method === "GET" && (/youtube\.com\/watch/i.test(formattedUrl) || /youtu\.be\//i.test(formattedUrl))) {
          const ytMatch = formattedUrl.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i);
          if (ytMatch && ytMatch[1]) {
            return Response.redirect("https://www.youtube-nocookie.com/embed/" + ytMatch[1] + "?autoplay=1&rel=0&iv_load_policy=3&enablejsapi=1", 302);
          }
        }

        // Google Search -> server.ts equivalent modern search renderer (avoids 429 reCAPTCHA)
        if (request.method === "GET" && isGoogleMainHost && parsedTarget.pathname === "/search" && (parsedTarget.searchParams.get("q") || "").trim()) {
          const modernHtml = await renderModernGoogleSearchHtml(parsedTarget, url.origin);
          const finalHtml = modernHtml.replace("</body>", `${buildIframeBridge(parsedTarget.origin, "null")}</body>`);
          return new Response(finalHtml, {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS },
          });
        }

        // Google Home -> clean Google Search home page (avoids reCAPTCHA/429 on shared Cloudflare IPs)
        if (
          request.method === "GET" &&
          isGoogleMainHost &&
          (parsedTarget.pathname === "/" ||
            parsedTarget.pathname === "/webhp" ||
            parsedTarget.pathname === "/imghp" ||
            parsedTarget.pathname === "/search")
        ) {
          const homeHtml = renderGoogleHomeHtml(parsedTarget, url.origin);
          const finalHtml = homeHtml.replace("</body>", `${buildIframeBridge(parsedTarget.origin, "null")}</body>`);
          return new Response(finalHtml, {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS },
          });
        }

        const hasBody = !["GET", "HEAD", "OPTIONS"].includes(request.method.toUpperCase());
        const skipReqHeaders = new Set([
          "host",
          "origin",
          "referer",
          "connection",
          "keep-alive",
          "transfer-encoding",
          "content-length",
          "accept-encoding",
          "cookie",
          "user-agent",
          "accept-language",
          "cdn-loop",
          "true-client-ip",
        ]);
        const upstreamHeaders = {};
        for (const [key, value] of request.headers.entries()) {
          const lower = key.toLowerCase();
          if (
            skipReqHeaders.has(lower) ||
            lower === "x-aboard-cookie" ||
            lower.startsWith("sec-fetch-") ||
            lower.startsWith("sec-ch-ua") ||
            lower.startsWith("x-forwarded-") ||
            lower.startsWith("cf-") ||
            lower === "x-real-ip"
          ) {
            continue;
          }
          upstreamHeaders[key] = value;
        }
        const aboardCookie = request.headers.get("x-aboard-cookie");
        if (aboardCookie) {
          upstreamHeaders["Cookie"] = aboardCookie;
        }
        upstreamHeaders["User-Agent"] = MODERN_CHROME_UA;
        if (!upstreamHeaders["accept"] && !upstreamHeaders["Accept"]) {
          upstreamHeaders["Accept"] = "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8";
        }
        upstreamHeaders["Accept-Language"] = "ja,en-US;q=0.7,en;q=0.3";
        upstreamHeaders["Referer"] = `${parsedTarget.origin}/`;
        if (hasBody) {
          upstreamHeaders["Origin"] = parsedTarget.origin;
        }

        const response = await fetch(formattedUrl, {
          method: request.method,
          headers: upstreamHeaders,
          body: hasBody ? request.body : undefined,
        });

        const finalUrl = response.url || formattedUrl;
        const contentType = response.headers.get("content-type") || "";
        const parsedUpstreamCookies = extractSetCookieEntries(response.headers, finalUrl);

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
            lowerKey === "set-cookie" ||
            lowerKey === "x-webkit-csp" ||
            lowerKey === "frame-ancestors" ||
            lowerKey === "content-encoding" ||
            lowerKey === "content-length"
          ) {
            continue;
          }
          newHeaders.set(key, value);
        }

        Object.entries(CORS_HEADERS).forEach(([k, v]) => newHeaders.set(k, v));
        newHeaders.set("Cross-Origin-Resource-Policy", "cross-origin");
        if (parsedUpstreamCookies.length > 0) {
          newHeaders.set("X-Aboard-Set-Cookie", JSON.stringify(parsedUpstreamCookies));
        }

        if (request.method === "HEAD") {
          return new Response(null, {
            status: response.status,
            headers: newHeaders,
          });
        }

        const proxyPrefix = `${url.origin}/proxy?url=`;
        const moduleProxyPrefix = `${url.origin}/m/`;

        if (contentType.includes("text/html")) {
          const rawHtml = await response.text();
          const syncUrlJson = finalUrl !== formattedUrl && !isGoogleMainHost ? JSON.stringify(finalUrl) : "null";
          const runtimeScript = buildSpaProxyRuntimeScript(
            finalUrl,
            proxyPrefix,
            moduleProxyPrefix,
            syncUrlJson,
            JSON.stringify(parsedUpstreamCookies)
          );
          const rewrittenHtml = rewriteProxyHtmlDocument(rawHtml, finalUrl, proxyPrefix, moduleProxyPrefix, runtimeScript);

          return new Response(rewrittenHtml, {
            status: response.status,
            headers: newHeaders,
          });
        }

        if (contentType.includes("text/css")) {
          const css = await response.text();
          return new Response(rewriteCssUrls(css, finalUrl, proxyPrefix), {
            status: response.status,
            headers: newHeaders,
          });
        }

        if (
          (contentType.includes("javascript") || contentType.includes("ecmascript")) &&
          !/\.(?:br|gz|wasm|data)(?:$|\?)/i.test(finalUrl)
        ) {
          const js = await response.text();
          return new Response(rewriteWindowTopRefs(js), {
            status: response.status,
            headers: newHeaders,
          });
        }

        return new Response(response.body, {
          status: response.status,
          headers: newHeaders,
        });
      } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        const isTimeout = /timeout|abort/i.test(msg);
        return new Response("Proxy error: " + msg, {
          status: isTimeout ? 504 : 502,
          headers: CORS_HEADERS,
        });
      }
    }

    if (request.method === "GET") {
      try {
        const ref = request.headers.get("referer");
        if (ref) {
          const refUrl = new URL(ref);
          const refTarget = refUrl.searchParams.get("url");
          if (refTarget && /^https?:\/\//i.test(refTarget)) {
            const intended = new URL(url.pathname + url.search, new URL(refTarget).origin).toString();
            return Response.redirect(`${url.origin}/proxy?url=${encodeURIComponent(intended)}`, 302);
          }
        }
      } catch {}
      if (request.headers.get("sec-fetch-dest") === "iframe") {
        return new Response(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Loading...</title></head><body style="background:#0c0c0d;color:#bfbfc9;font-family:sans-serif;"><script>(function(){try{if(window.parent&&window.parent!==window){window.parent.postMessage({type:"ABOARD_RESOLVE_RELATIVE",path:location.pathname+location.search+location.hash},"*");}}catch(e){}})();</script></body></html>`,
          { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", ...CORS_HEADERS } }
        );
      }
    }

    return new Response("Not Found", { status: 404, headers: CORS_HEADERS });
  },
};
