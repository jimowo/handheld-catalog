"use client";

import { useMemo, useState } from "react";
import { FilterAside, FilterBlock, FilterSelect, Pager } from "@/components/browse-ports";
import { FollowUnlockHint } from "@/components/follow-unlock-banner";
import { SteamGameList, type SteamListItem } from "@/components/steam-game-list";
import { useToyRuntime } from "@/components/toy-runtime";
import { Input } from "@/components/ui/input";
import {
  devices,
  GAME_GENRES,
  remakeCover,
  remakes,
  type RemakeKind,
  type RemakeStatus,
} from "@/data/catalog";

const pageSize = 30;
const remakeKinds: Array<"全部" | RemakeKind> = [
  "全部",
  "民间/同人重制",
  "HD-2D/高清3D重制",
  "高清纹理重制",
  "开源重制/复刻",
];
const remakeStatuses: Array<"全部" | RemakeStatus> = ["全部", "已发布", "试玩版", "更新维护"];
const sortModes = ["最新更新", "热门优先", "名称排序"] as const;

export function BrowseRemakes() {
  const { unlocked, myDevices, favorites } = useToyRuntime();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"全部" | RemakeKind>("全部");
  const [status, setStatus] = useState<"全部" | RemakeStatus>("全部");
  const [genre, setGenre] = useState("全部");
  const [deviceFilter, setDeviceFilter] = useState("全部");
  const [sortBy, setSortBy] = useState<(typeof sortModes)[number]>("最新更新");
  const [onlyMyDevices, setOnlyMyDevices] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showLockTip, setShowLockTip] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = remakes.filter((entry) => {
      if (kind !== "全部" && entry.kind !== kind) return false;
      if (status !== "全部" && entry.status !== status) return false;
      if (genre !== "全部" && !(entry.genres ?? ["其他佳作"]).includes(genre)) return false;
      if (deviceFilter !== "全部" && !entry.deviceSlugs.includes(deviceFilter)) return false;
      if (onlyMyDevices && myDevices.length > 0 && !entry.deviceSlugs.some((slug) => myDevices.includes(slug))) {
        return false;
      }
      if (onlyFavorites && !favorites.includes(`remake:${entry.slug}`)) return false;
      if (!q) return true;
      const hay = `${entry.title} ${entry.originalTitle} ${entry.creator} ${entry.kind} ${entry.systems.join(" ")} ${entry.videos
        .map((v) => `${v.title} ${v.author}`)
        .join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "名称排序") return a.title.localeCompare(b.title);
      if (sortBy === "热门优先") {
        const scoreA = (remakeCover(a) ? 4 : 0) + (a.videos.length > 0 ? 2 : 0) + (a.status === "已发布" ? 1 : 0);
        const scoreB = (remakeCover(b) ? 4 : 0) + (b.videos.length > 0 ? 2 : 0) + (b.status === "已发布" ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
      }
      return b.updated.localeCompare(a.updated);
    });
  }, [query, kind, status, genre, deviceFilter, sortBy, onlyMyDevices, onlyFavorites, myDevices, favorites]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageItems: SteamListItem[] = filtered.slice((safePage - 1) * pageSize, safePage * pageSize).map((entry) => {
    const v = entry.videos[0];
    return {
      id: `remake:${entry.slug}`,
      href: `/remakes/${entry.slug}`,
      title: entry.title,
      subtitle: `${(entry.genres ?? ["其他佳作"])[0]} · ${entry.systems.slice(0, 2).join(" / ")}`,
      sourceBadge: entry.kind,
      status: entry.status,
      genres: entry.genres ?? ["其他佳作"],
      systems: entry.systems,
      deviceSlugs: entry.deviceSlugs,
      summary: entry.summary,
      updated: entry.updated,
      coverUrl: remakeCover(entry),
      videoCount: entry.videos.length,
      bvid: v?.bvid,
      videoTitle: v?.title,
      videoAuthor: v?.author,
    };
  });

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
              placeholder="游戏名、作者或平台"
              className="rounded-md"
            />
          </FilterBlock>

          <FilterBlock title="排序">
            <FilterSelect
              value={sortBy}
              onChange={(v) => {
                setSortBy(v as (typeof sortModes)[number]);
                setPage(1);
              }}
              options={sortModes.map((m) => ({ value: m, label: m }))}
            />
          </FilterBlock>

          <FilterBlock title="重制形态">
            <div className="flex flex-wrap gap-1.5">
              {remakeKinds.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setKind(opt);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs ${
                    kind === opt
                      ? "bg-primary font-medium text-primary-foreground"
                      : "bg-secondary text-foreground hover:bg-secondary/80"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </FilterBlock>

          <FilterBlock title="适配机型">
            <FilterSelect
              value={deviceFilter}
              onChange={(v) => {
                setDeviceFilter(v);
                setPage(1);
              }}
              options={[
                { value: "全部", label: "全部机型" },
                ...devices.map((d) => ({ value: d.slug, label: d.name })),
              ]}
            />
          </FilterBlock>

          <FilterBlock title="游戏类型">
            <FilterSelect
              value={genre}
              onChange={(v) => {
                setGenre(v);
                setPage(1);
              }}
              options={[
                { value: "全部", label: "全部类型" },
                ...GAME_GENRES.map((g) => ({ value: g, label: g })),
              ]}
            />
          </FilterBlock>

          <FilterBlock title="当前状态">
            <div className="flex flex-wrap gap-1.5">
              {remakeStatuses.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setStatus(opt);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs ${
                    status === opt
                      ? "bg-primary font-medium text-primary-foreground"
                      : "bg-secondary text-foreground hover:bg-secondary/80"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </FilterBlock>

          <FilterBlock title="我的筛选">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => togglePremium(setOnlyMyDevices)}
                className={`w-full rounded-md border px-2.5 py-1.5 text-left text-xs ${
                  onlyMyDevices
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                只看我的掌机能玩
              </button>
              <button
                type="button"
                onClick={() => togglePremium(setOnlyFavorites)}
                className={`w-full rounded-md border px-2.5 py-1.5 text-left text-xs ${
                  onlyFavorites
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                仅看我的收藏
              </button>
            </div>
            {showLockTip ? <FollowUnlockHint featureName="我的掌机与收藏筛选" /> : null}
          </FilterBlock>
        </div>
      </FilterAside>

      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="section-title text-foreground">重制区</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              收录民间重制、HD-2D / 3D 翻新、高清纹理与开源复刻作品，悬停右侧预览封面与 B 站实机。
            </p>
          </div>
          <span className="text-sm text-muted-foreground">{filtered.length} 条结果</span>
        </div>

        <SteamGameList items={pageItems} emptyText="当前筛选条件下暂无重制作品，试试放宽条件。" />

        <Pager page={safePage} pageCount={pageCount} onPage={setPage} />
      </div>
    </div>
  );
}
