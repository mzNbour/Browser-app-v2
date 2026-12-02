/**
 * Cloudflare Workers (src/index.js) - Iframe Restriction Bypass Web Proxy
 */

export default {
  async fetch(request, env, ctx) {
    // 1. CORS プリフライトリクエストの処理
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
    
    // /proxy またはルートパスで url パラメータを受け取る
    if (url.pathname === "/proxy" || url.pathname === "/") {
      const targetUrl = url.searchParams.get("url");
      if (!targetUrl) {
        return new Response("Missing 'url' parameter. Example: /proxy?url=https://example.com", {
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

        // YouTube通常ページの埋め込み自動転換
        if (/youtube\.com\/watch/i.test(formattedUrl) || /youtu\.be\//i.test(formattedUrl)) {
          const ytMatch = formattedUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\\s]{11})/i);
          if (ytMatch && ytMatch[1]) {
            return Response.redirect("https://www.youtube.com/embed/" + ytMatch[1] + "?autoplay=1&enablejsapi=1", 302);
          }
        }

        // ターゲットURLをフェッチ
        const response = await fetch(formattedUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "ja,en-US;q=0.7,en;q=0.3"
          }
        });

        const contentType = response.headers.get("content-type") || "";
        
        // ヘッダーコピーおよび iframe 制限ヘッダーの除去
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

        // CORSヘッダーを付与
        newHeaders.set("Access-Control-Allow-Origin", "*");
        newHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
        newHeaders.set("Access-Control-Allow-Headers", "*");
        newHeaders.set("Access-Control-Expose-Headers", "*");

        // HTMLの場合は <base href="..."> などを挿入して相対リンク切れを補正
        if (contentType.includes("text/html")) {
          let html = await response.text();
          html = html.replace(/<meta[^>]*http-equiv=["']?(Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, "");
          const baseTag = `<base href="${formattedUrl}">`;
          const baseTarget = '<base target="_self">';
          const interceptScript = `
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
                    if (target && /^https?:\/\//i.test(target)) {
                      rawUrl = target;
                      parsed = new URL(rawUrl);
                    }
                  }

                  if (/google\.[a-z.]+/i.test(parsed.hostname) && !parsed.searchParams.has("igu")) {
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
          `;
          const injection = `\n${baseTag}\n${baseTarget}\n${interceptScript}\n`;

          if (html.includes("<head>")) {
            html = html.replace("<head>", `<head>${injection}`);
          } else if (html.includes("<HEAD>")) {
            html = html.replace("<HEAD>", `<HEAD>${injection}`);
          } else if (html.includes("<html>")) {
            html = html.replace("<html>", `<html><head>${injection}</head>`);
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
        return new Response("Proxy error: " + (err && err.message ? err.message : String(err)), { status: 500 });
      }
    }

    return new Response("Not Found", { status: 404 });
  }
};
