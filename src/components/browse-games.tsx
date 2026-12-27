"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { FilterAside, FilterBlock, FilterSelect, Pager } from "@/components/browse-ports";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { SteamGameList, type SteamListItem } from "@/components/steam-game-list";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";
import {
  GAME_GENRES,
  devices,
  hansCover,
  hansEntries,
  portCover,
  ports,
  remakeCover,
  remakes,
} from "@/data/catalog";

const pageSize = 30;
type SourceTab = "全部" | "移植" | "汉化" | "重制";
type StoreSort = "实测优先" | "最新更新" | "名称排序";

type UnifiedItem = SteamListItem & {
  source: "移植" | "汉化" | "重制";
  hasVideo: boolean;
  favKey: string;
  searchHay: string;
};

const unifiedCatalog: UnifiedItem[] = [
  ...ports.map((p) => ({
    id: `port:${p.slug}`,
    href: `/ports/${p.slug}`,
    title: p.title,
    subtitle: `移植 · ${p.systems[0] || p.kind}`,
    sourceBadge: `移植 · ${p.kind.replace("移植", "").trim() || "原生"}`,
    source: "移植" as const,
    status: p.status,
    systems: p.systems,
    deviceSlugs: p.deviceSlugs,
    genres: p.genres ?? ["其他佳作"],
    summary: p.summary,
    hasVideo: (p.videos?.length ?? 0) > 0,
    videoCount: p.videos?.length ?? 0,
    bvid: p.videos?.[0]?.bvid,
    videoTitle: p.videos?.[0]?.title,
    videoAuthor: p.videos?.[0]?.author || p.porter,
    coverUrl: portCover(p),
    updated: p.updated || "",
    favKey: `port:${p.slug}`,
    searchHay: `${p.title} ${p.originalTitle} ${p.summary} ${p.porter} ${p.systems.join(" ")} ${(p.genres ?? []).join(" ")}`.toLowerCase(),
  })),
  ...hansEntries.map((h) => ({
    id: `hans:${h.slug}`,
    href: `/hans/${h.slug}`,
    title: h.title,
    subtitle: `汉化 · ${h.systems[0] || h.kind}`,
    sourceBadge: "汉化",
    source: "汉化" as const,
    status: h.status,
    systems: h.systems,
    deviceSlugs: h.deviceSlugs,
    genres: h.genres ?? ["其他佳作"],
    summary: h.summary,
    hasVideo: (h.videos?.length ?? 0) > 0,
    videoCount: h.videos?.length ?? 0,
    bvid: h.videos?.[0]?.bvid,
    videoTitle: h.videos?.[0]?.title,
    videoAuthor: h.videos?.[0]?.author,
    coverUrl: hansCover(h),
    updated: h.updated || "",
    favKey: `hans:${h.slug}`,
    searchHay: `${h.title} ${h.summary} ${h.systems.join(" ")} ${(h.genres ?? []).join(" ")}`.toLowerCase(),
  })),
  ...remakes.map((r) => ({
    id: `remake:${r.slug}`,
    href: `/remakes/${r.slug}`,
    title: r.title,
    subtitle: `重制 · ${r.systems[0] || r.kind}`,
    sourceBadge: `重制 · ${r.kind.replace("重制", "").trim() || "民间"}`,
    source: "重制" as const,
    status: r.status,
    systems: r.systems,
    deviceSlugs: r.deviceSlugs,
    genres: r.genres ?? ["其他佳作"],
    summary: r.summary,
    hasVideo: (r.videos?.length ?? 0) > 0,
    videoCount: r.videos?.length ?? 0,
    bvid: r.videos?.[0]?.bvid,
    videoTitle: r.videos?.[0]?.title,
    videoAuthor: r.videos?.[0]?.author || r.creator,
    coverUrl: remakeCover(r),
    updated: r.updated || "",
    favKey: `remake:${r.slug}`,
    searchHay: `${r.title} ${r.originalTitle} ${r.summary} ${r.creator} ${r.systems.join(" ")} ${(r.genres ?? []).join(" ")}`.toLowerCase(),
  })),
];

export function BrowseGames() {
  const { unlocked, myDevices, favorites } = useToyRuntime();
  const searchParams = useSearchParams();
  const genreParam = searchParams.get("genre") || "全部";
  const sourceParam = (searchParams.get("source") as SourceTab) || "全部";
  const sortParam = searchParams.get("sort") as StoreSort | null;

  const [genre, setGenre] = useState<string>(genreParam);
  const [source, setSource] = useState<SourceTab>(
    sourceParam === "移植" || sourceParam === "汉化" || sourceParam === "重制" ? sourceParam : "全部",
  );
  const [deviceFilter, setDeviceFilter] = useState("全部");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<StoreSort>(
    sortParam === "最新更新" || sortParam === "名称排序" ? sortParam : "实测优先",
  );
  const [onlyMyDevices, setOnlyMyDevices] = useState(false);
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setGenre(genreParam);
    setPage(1);
  }, [genreParam]);

  useEffect(() => {
    if (sortParam === "最新更新" || sortParam === "名称排序" || sortParam === "实测优先") {
      setSortBy(sortParam);
      setPage(1);
    }
  }, [sortParam]);

  const genreCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of unifiedCatalog) {
      if (source !== "全部" && item.source !== source) continue;
      for (const g of item.genres) {
        map.set(g, (map.get(g) || 0) + 1);
      }
    }
    return map;
  }, [source]);

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matched = unifiedCatalog.filter((item) => {
      if (source !== "全部" && item.source !== source) return false;
      if (genre !== "全部" && !item.genres.includes(genre)) return false;
      if (deviceFilter !== "全部" && !item.deviceSlugs.includes(deviceFilter)) return false;
      if (onlyMyDevices && myDevices.length > 0 && !item.deviceSlugs.some((s) => myDevices.includes(s))) {
        return false;
      }
      if (onlyWithVideo && !item.hasVideo) return false;
      if (onlyFavorites && !favorites.includes(item.favKey)) return false;
      if (terms.length > 0 && !terms.every((t) => item.searchHay.includes(t))) return false;
      return true;
    });

    return matched.sort((a, b) => {
      if (sortBy === "最新更新") return b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title);
      if (sortBy === "名称排序") return a.title.localeCompare(b.title);
      const scoreA = (a.coverUrl ? 4 : 0) + (a.hasVideo ? 2 : 0);
      const scoreB = (b.coverUrl ? 4 : 0) + (b.hasVideo ? 2 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.updated.localeCompare(a.updated);
    });
  }, [source, genre, deviceFilter, query, sortBy, onlyMyDevices, onlyWithVideo, onlyFavorites, myDevices, favorites]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function togglePremium(setter: (fn: (prev: boolean) => boolean) => void) {
    if (!unlocked) {
      setShowLockTip(true);
      return;
    }
    setter((prev) => !prev);
    setPage(1);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <FilterAside>
        <div className="space-y-5">
          <FilterBlock title="搜索">
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="游戏名、平台或 UP 主"
              className="rounded-md"
            />
          </FilterBlock>

          <FilterBlock title="来源">
            <div className="flex flex-wrap gap-1.5">
              {(["全部", "移植", "汉化", "重制"] as SourceTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setSource(tab);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs ${
                    source === tab
                      ? "bg-primary text-primary-foreground font-medium"
                      : "bg-secondary text-foreground hover:bg-secondary/80"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </FilterBlock>

          <FilterBlock title="游戏类型">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setGenre("全部");
                  setPage(1);
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                  genre === "全部"
                    ? "bg-primary text-primary-foreground font-medium"
                    : "bg-secondary/70 text-foreground hover:bg-secondary"
                }`}
              >
                <span>全部类型</span>
                <span className="opacity-80">{unifiedCatalog.length}</span>
              </button>
              {GAME_GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGenre(g);
                    setPage(1);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                    genre === g
                      ? "bg-primary text-primary-foreground font-medium"
                      : "bg-secondary/50 text-foreground/90 hover:bg-secondary"
                  }`}
                >
                  <span className="truncate">{g}</span>
                  <span className="shrink-0 opacity-75">{genreCounts.get(g) || 0}</span>
                </button>
              ))}
            </div>
          </FilterBlock>

          <FilterBlock title="排序">
            <FilterSelect
              value={sortBy}
              onChange={(value) => {
                setSortBy(value as StoreSort);
                setPage(1);
              }}
              options={["实测优先", "最新更新", "名称排序"]}
            />
          </FilterBlock>

          <FilterBlock title="适配机型">
            <FilterSelect
              value={deviceFilter}
              onChange={(value) => {
                setDeviceFilter(value);
                setPage(1);
              }}
              options={[
                { value: "全部", label: `全部机型（${devices.length} 款）` },
                ...devices.map((d) => ({ value: d.slug, label: d.name })),
              ]}
            />
          </FilterBlock>

          <FilterBlock title="进阶筛选（关注解锁）">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => togglePremium(setOnlyMyDevices)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                  onlyMyDevices ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                <span>只看我的掌机能玩 ({myDevices.length})</span>
                {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
              </button>
              <button
                type="button"
                onClick={() => togglePremium(setOnlyWithVideo)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                  onlyWithVideo ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                <span>仅看已挂 B 站实测视频</span>
                {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
              </button>
              <button
                type="button"
                onClick={() => togglePremium(setOnlyFavorites)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                  onlyFavorites ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                <span>仅看我的收藏</span>
                {!unlocked ? <Lock className="size-3 shrink-0" /> : null}
              </button>
              {onlyMyDevices && myDevices.length === 0 ? (
                <p className="text-[11px] text-muted-foreground">请先到「机型库」勾选你手头的掌机</p>
              ) : null}
              {showLockTip && !unlocked ? <FollowUnlockHint featureName="我的掌机筛选、收藏夹与实测过滤" /> : null}
            </div>
          </FilterBlock>
        </div>
      </FilterAside>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="section-title text-2xl text-foreground">
            {genre === "全部" ? "按类型逛 · 全部游戏库" : genre}
          </h1>
          <p className="shrink-0 text-sm text-muted-foreground">{filtered.length} 条结果</p>
        </div>

        <SteamGameList
          items={pageItems}
          emptyText="当前筛选条件下没有找到匹配作品，试试切换游戏类型或清空关键词。"
        />

        <Pager
          page={safePage}
          pageCount={pageCount}
          onPage={(next) => {
            setPage(next);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </section>
    </div>
  );
}
