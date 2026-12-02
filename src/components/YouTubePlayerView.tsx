import React, { useEffect, useState, useCallback } from "react";
import {
  Play,
  RotateCcw,
  Search,
  Youtube,
  Sparkles,
  ListVideo,
  Music,
  Compass,
  AlertCircle,
  Gamepad2,
  Newspaper,
  Cpu,
  Coffee,
  ShieldCheck,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { extractYoutubeId, extractYoutubeSearchQuery } from "../utils/youtube";

interface YouTubePlayerViewProps {
  url: string;
  apiBaseUrl?: string;
  onNavigate: (newUrl: string) => void;
  onTitleChange?: (title: string) => void;
}

interface VideoItem {
  id: string;
  title: string;
  author: string;
  duration: string;
  views?: string;
  published?: string;
  thumbnail?: string;
}

// ネットワーク障害時のフォールバック用（実在確認済みIDのみ）
const FALLBACK_VIDEOS: VideoItem[] = [
  {
    id: "rFZHOHl-L8A",
    title: "lofi hip hop radio 📚 beats to relax/study to",
    author: "Lofi Girl",
    duration: "LIVE",
  },
  {
    id: "4t4AQ15yj1M",
    title: "christmas lofi radio 🎄 cozy ambience to relax to",
    author: "Lofi Girl",
    duration: "LIVE",
  },
  {
    id: "Jn09UdSb3aA",
    title: "The Best of Chopin",
    author: "HALIDONMUSIC",
    duration: "1:55:26",
  },
  {
    id: "S_dfq9rFWAE",
    title: "Moscow Russia Aerial Drone 4K",
    author: "Timelab Pro",
    duration: "3:44",
  },
];

const CATEGORIES = [
  { id: "all", label: "おすすめ", icon: Compass },
  { id: "music", label: "音楽", icon: Music },
  { id: "gaming", label: "ゲーム", icon: Gamepad2 },
  { id: "news", label: "ニュース", icon: Newspaper },
  { id: "tech", label: "テック", icon: Cpu },
  { id: "relax", label: "作業用BGM", icon: Coffee },
];

export default function YouTubePlayerView({
  url,
  apiBaseUrl = "",
  onNavigate,
  onTitleChange,
}: YouTubePlayerViewProps) {
  const [videoId, setVideoId] = useState<string | null>(() => extractYoutubeId(url));
  const [searchQuery, setSearchQuery] = useState<string>(() => extractYoutubeSearchQuery(url) || "");
  const [activeSearchTerm, setActiveSearchTerm] = useState<string>(() => extractYoutubeSearchQuery(url) || "");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const [videoTitle, setVideoTitle] = useState("読み込み中...");
  const [videoAuthor, setVideoAuthor] = useState("");
  const [videoViews, setVideoViews] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [playabilityWarning, setPlayabilityWarning] = useState<string | null>(null);

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [relatedVideos, setRelatedVideos] = useState<VideoItem[]>([]);
  const [continuation, setContinuation] = useState<string | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [embedMode, setEmbedMode] = useState<"standard" | "nocookie">("standard");
  const [reloadNonce, setReloadNonce] = useState(0);

  // URL変化の同期
  useEffect(() => {
    const id = extractYoutubeId(url);
    const sq = extractYoutubeSearchQuery(url);
    setVideoId(id);
    setPlayabilityWarning(null);
    setShowFullDesc(false);
    if (sq !== null) {
      setSearchQuery(sq);
      setActiveSearchTerm(sq);
    } else if (!id) {
      setActiveSearchTerm("");
    }
  }, [url]);

  const normalizedBaseUrl = apiBaseUrl ? apiBaseUrl.trim().replace(/\/+$/, "") : "";

  // 検索 / カテゴリ一覧を取得
  const fetchVideos = useCallback(async (q: string, category: string) => {
    setIsLoadingList(true);
    setContinuation(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      params.set("category", category);
      params.set("hl", "ja");
      const resp = await fetch(`${normalizedBaseUrl}/api/youtube/search?${params.toString()}`);
      if (!resp.ok) throw new Error("Failed to fetch YouTube search");
      const data = await resp.json();
      if (Array.isArray(data.videos) && data.videos.length > 0) {
        setVideos(data.videos);
        setContinuation(typeof data.continuation === "string" && data.continuation ? data.continuation : null);
      } else {
        setVideos(FALLBACK_VIDEOS);
      }
    } catch {
      setVideos(FALLBACK_VIDEOS);
    } finally {
      setIsLoadingList(false);
    }
  }, [normalizedBaseUrl]);

  const handleLoadMoreVideos = useCallback(async () => {
    if (!continuation || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams();
      if (activeSearchTerm) params.set("q", activeSearchTerm);
      params.set("category", activeCategory);
      params.set("hl", "ja");
      params.set("continuation", continuation);
      const resp = await fetch(`${normalizedBaseUrl}/api/youtube/search?${params.toString()}`);
      if (!resp.ok) throw new Error("Failed to load more videos");
      const data = await resp.json();
      const nextItems: VideoItem[] = Array.isArray(data.videos) ? data.videos : [];
      if (nextItems.length > 0) {
        setVideos((prev) => {
          const seen = new Set(prev.map((v) => v.id));
          const merged = [...prev];
          for (const item of nextItems) {
            if (item.id && !seen.has(item.id)) {
              seen.add(item.id);
              merged.push(item);
            }
          }
          return merged;
        });
      }
      setContinuation(typeof data.continuation === "string" && data.continuation ? data.continuation : null);
    } catch {
      // keep existing items on error
    } finally {
      setIsLoadingMore(false);
    }
  }, [continuation, isLoadingMore, activeSearchTerm, activeCategory, normalizedBaseUrl]);

  // 検索クエリまたはカテゴリ変更時に動画リストを取得
  useEffect(() => {
    fetchVideos(activeSearchTerm, activeCategory);
  }, [activeSearchTerm, activeCategory, fetchVideos]);

  // 再生中の動画メタデータと関連動画を取得
  useEffect(() => {
    if (!videoId) {
      setVideoTitle("YouTube");
      setVideoAuthor("");
      setVideoViews("");
      setVideoDescription("");
      setRelatedVideos([]);
      return;
    }

    let cancelled = false;
    setVideoTitle("読み込み中...");
    setVideoAuthor("");
    setVideoViews("");
    setVideoDescription("");
    setPlayabilityWarning(null);

    const loadMeta = async () => {
      try {
        const resp = await fetch(`${normalizedBaseUrl}/api/youtube/video?id=${encodeURIComponent(videoId)}`);
        if (resp.ok && !cancelled) {
          const data = await resp.json();
          if (Array.isArray(data.relatedVideos) && data.relatedVideos.length > 0) {
            setRelatedVideos(data.relatedVideos);
          }
          if (data.title) {
            setVideoTitle(data.title);
            setVideoAuthor(data.author || "");
            setVideoViews(data.views ? `${Number(data.views).toLocaleString()} 回視聴` : "");
            setVideoDescription(data.description || "");
            if (
              data.playabilityStatus &&
              data.playabilityStatus !== "OK" &&
              data.playabilityStatus !== "LOGIN_REQUIRED" &&
              data.reason
            ) {
              setPlayabilityWarning(data.reason);
            }
            return;
          }
        }
      } catch {
        // fallback to oEmbed
      }

      try {
        const targetUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const oembed = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`);
        if (oembed.ok && !cancelled) {
          const data = await oembed.json();
          setVideoTitle(data.title || `YouTube 動画 (${videoId})`);
          setVideoAuthor(data.author_name || "YouTube");
          return;
        }
      } catch {
        // ignore
      }

      if (!cancelled) {
        setVideoTitle(`YouTube 動画 (${videoId})`);
        setVideoAuthor("YouTube");
      }
    };

    loadMeta();
    return () => {
      cancelled = true;
    };
  }, [videoId, normalizedBaseUrl]);

  const onTitleChangeRef = React.useRef(onTitleChange);
  onTitleChangeRef.current = onTitleChange;

  useEffect(() => {
    if (!onTitleChangeRef.current) return;
    if (videoId) {
      if (videoTitle && videoTitle !== "読み込み中...") {
        onTitleChangeRef.current(`${videoTitle} - YouTube`);
      }
    } else if (activeSearchTerm) {
      onTitleChangeRef.current(`${activeSearchTerm} - YouTube`);
    } else {
      onTitleChangeRef.current("YouTube");
    }
  }, [videoId, videoTitle, activeSearchTerm]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const extractedId = extractYoutubeId(trimmed);
    if (extractedId) {
      onNavigate(`https://www.youtube.com/watch?v=${extractedId}`);
      return;
    }

    setActiveSearchTerm(trimmed);
    onNavigate(`https://www.youtube.com/results?search_query=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectCategory = (catId: string) => {
    setActiveCategory(catId);
    setActiveSearchTerm("");
    setSearchQuery("");
    if (videoId) {
      // 再生中ならサイドバーだけ更新する（再生を止めない）
      return;
    }
    onNavigate("https://www.youtube.com");
  };

  const embedDomain = embedMode === "nocookie" ? "https://www.youtube-nocookie.com" : "https://www.youtube.com";
  const embedSrc = videoId
    ? `${embedDomain}/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
    : "";

  const sidebarList = videoId && relatedVideos.length > 0 && !activeSearchTerm ? relatedVideos : videos;

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f] text-gray-100 overflow-y-auto">
      {/* 1. 上部YouTubeヘッダー */}
      <div className="sticky top-0 z-20 bg-[#0f0f0f]/95 backdrop-blur border-b border-white/10 px-4 md:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setActiveSearchTerm("");
            setSearchQuery("");
            setActiveCategory("all");
            onNavigate("https://www.youtube.com");
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="px-2 py-1 bg-[#ff0000] text-white rounded-lg shadow-md shadow-[#ff0000]/20 flex items-center justify-center">
            <Youtube size={20} />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white group-hover:text-red-400 transition-colors">
              YouTube
            </span>
            <span className="ml-1.5 text-[10px] text-gray-400 font-medium">JP</span>
          </div>
        </button>

        {/* 検索バー（キーワード検索・URL貼付両対応） */}
        <form onSubmit={handleSearchSubmit} className="flex items-center flex-1 max-w-xl w-full">
          <div className="relative flex-1 flex items-center">
            <input
              type="text"
              placeholder="キーワードで検索、または YouTube URL / ID を入力..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121212] border border-[#303030] text-sm text-gray-100 placeholder-gray-500 rounded-l-full py-2 pl-4 pr-3 focus:outline-none focus:border-[#3ea6ff]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#222222] hover:bg-[#303030] border border-l-0 border-[#303030] px-5 py-2 rounded-r-full text-gray-200 flex items-center justify-center transition-colors cursor-pointer"
            title="検索"
          >
            <Search size={18} />
          </button>
        </form>
      </div>

      {/* 2. メインコンテンツ */}
      {videoId ? (
        /* ===== 動画再生モード ===== */
        <div className="p-4 md:p-6 flex-1 flex flex-col lg:flex-row gap-6 max-w-[1440px] mx-auto w-full">
          {/* 左側：プレイヤー＆動画情報 */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="relative aspect-video w-full bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl">
              <iframe
                key={`${videoId}-${embedMode}-${reloadNonce}`}
                src={embedSrc}
                title={videoTitle}
                className="w-full h-full border-0"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {playabilityWarning && (
              <div className="flex items-start gap-2.5 bg-amber-950/50 border border-amber-500/30 text-amber-200 rounded-xl px-4 py-3 text-xs">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-400" />
                <div>
                  <div className="font-semibold">再生に関する注意: {playabilityWarning}</div>
                  <div className="text-amber-300/80 mt-0.5">
                    再生できない場合は右下の「プライバシーモード切替」をお試しいただくか、関連動画から別の動画をお選びください。
                  </div>
                </div>
              </div>
            )}

            {/* 動画タイトル・操作バー */}
            <div className="bg-[#181818] border border-white/10 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-base md:text-lg font-bold text-white leading-snug">{videoTitle}</h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mt-1.5">
                    {videoAuthor && <span className="font-semibold text-gray-200">{videoAuthor}</span>}
                    {videoViews && <span>• {videoViews}</span>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEmbedMode((m) => (m === "standard" ? "nocookie" : "standard"))}
                    className={`text-xs px-3 py-1.5 rounded-full border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      embedMode === "nocookie"
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                        : "bg-[#272727] border-white/10 text-gray-300 hover:bg-[#333]"
                    }`}
                    title="再生エラーが出る場合にプレイヤーサーバーを切り替えます"
                  >
                    <ShieldCheck size={13} />
                    {embedMode === "nocookie" ? "プライバシーモードON" : "別サーバーで再生"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#333] border border-white/10 text-gray-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw size={13} /> 再読み込み
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("https://www.youtube.com")}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#333] border border-white/10 text-gray-300 transition-colors cursor-pointer"
                  >
                    一覧へ戻る
                  </button>
                </div>
              </div>

              {videoDescription && (
                <div className="bg-[#222222] rounded-lg p-3 text-xs text-gray-300 leading-relaxed">
                  <p className={showFullDesc ? "whitespace-pre-wrap" : "line-clamp-3 whitespace-pre-wrap"}>
                    {videoDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFullDesc((v) => !v)}
                    className="mt-1.5 text-[11px] font-semibold text-white/80 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {showFullDesc ? (
                      <>
                        一部を表示 <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        もっと見る <ChevronDown size={13} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 右側：関連動画 / 検索結果 */}
          <div className="w-full lg:w-[390px] shrink-0 flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <ListVideo size={14} className="text-[#ff4e4e]" />
                {activeSearchTerm ? `「${activeSearchTerm}」の検索結果` : "次の動画・関連動画"}
              </span>
              <span className="text-[11px] text-gray-500">{sidebarList.length} 件</span>
            </div>

            <div className="space-y-2.5">
              {sidebarList.map((video) => {
                const isCurrent = video.id === videoId;
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => onNavigate(`https://www.youtube.com/watch?v=${video.id}`)}
                    className={`w-full flex gap-3 p-2 rounded-xl text-left border transition-all group cursor-pointer ${
                      isCurrent
                        ? "bg-red-500/10 border-red-500/30"
                        : "bg-[#181818] border-transparent hover:bg-[#242424] hover:border-white/10"
                    }`}
                  >
                    <div className="relative w-36 h-20 rounded-lg bg-black shrink-0 overflow-hidden">
                      <img
                        src={video.thumbnail || `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] px-1.5 py-0.5 rounded text-white font-mono">
                        {video.duration}
                      </span>
                      {isCurrent && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-[#ff4e4e]">
                          <Play size={18} fill="currentColor" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 py-0.5">
                      <h4
                        className={`text-xs font-semibold line-clamp-2 leading-snug ${
                          isCurrent ? "text-[#ff6b6b]" : "text-gray-100 group-hover:text-white"
                        }`}
                      >
                        {video.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-1 truncate">{video.author}</p>
                      {(video.views || video.published) && (
                        <p className="text-[10px] text-gray-500 mt-0.5 truncate">
                          {[video.views, video.published].filter(Boolean).join(" • ")}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ===== ホーム / 検索結果グリッドモード ===== */
        <div className="p-4 md:p-6 max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-5">
          {/* カテゴリチップ */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isSelected = !activeSearchTerm && activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  className={`flex items-center gap-1.5 text-xs font-medium py-1.5 px-3.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white text-black border-white"
                      : "bg-[#272727] border-white/10 text-gray-200 hover:bg-[#3a3a3a]"
                  }`}
                >
                  <Icon size={13} />
                  {category.label}
                </button>
              );
            })}

            {activeSearchTerm && (
              <div className="ml-auto flex items-center gap-2 text-xs text-gray-400">
                <Sparkles size={13} className="text-red-400" />
                <span>「{activeSearchTerm}」の検索結果</span>
              </div>
            )}
          </div>

          {isLoadingList ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <Loader2 size={32} className="animate-spin text-red-500" />
              <span className="text-xs">YouTube から動画を読み込んでいます...</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {videos.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => onNavigate(`https://www.youtube.com/watch?v=${video.id}`)}
                    className="flex flex-col text-left bg-[#181818] hover:bg-[#222222] border border-white/5 hover:border-white/15 rounded-xl overflow-hidden transition-all group cursor-pointer"
                  >
                    <div className="relative aspect-video w-full bg-black overflow-hidden">
                      <img
                        src={video.thumbnail || `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                      />
                      <span className="absolute bottom-2 right-2 bg-black/85 text-[11px] px-1.5 py-0.5 rounded text-white font-mono">
                        {video.duration}
                      </span>
                    </div>
                    <div className="p-3 flex flex-col gap-1">
                      <h3 className="text-sm font-semibold text-gray-100 line-clamp-2 leading-snug group-hover:text-white">
                        {video.title}
                      </h3>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{video.author}</p>
                      {(video.views || video.published) && (
                        <p className="text-[11px] text-gray-500 truncate">
                          {[video.views, video.published].filter(Boolean).join(" • ")}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              {continuation && (
                <div className="flex justify-center pt-2 pb-4">
                  <button
                    type="button"
                    onClick={handleLoadMoreVideos}
                    disabled={isLoadingMore}
                    className="px-7 py-2.5 rounded-full bg-[#272727] hover:bg-[#3a3a3a] border border-white/10 text-sm font-medium text-gray-100 flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isLoadingMore && <Loader2 size={15} className="animate-spin" />}
                    {isLoadingMore ? "読み込み中..." : "もっと表示"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
