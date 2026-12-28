import Link from "next/link";
import { CalendarClock, Flame, Sparkles } from "lucide-react";
import { Capsule } from "@/components/capsule";
import { CoverImage } from "@/components/cover-image";
import { StatusBadge } from "@/components/status-badge";
import { ToyActions } from "@/components/toy-actions";
import homeSummary from "./generated/home-summary.json";

export function ToyHomePage() {
  const {
    latestUpdated,
    counts,
    genreCounts,
    hotDevices,
    spotlightCover,
    pickedPorts,
    pickedHans,
    pickedRemakes,
    recent,
    spotlight: featured,
  } = homeSummary;
  const spotlight = featured[0];
  const queue = featured.slice(1);
  const totalEntries = counts.ports + counts.hansEntries + (counts.remakes ?? 0);

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Top Freshness & Live Stats Strip */}
      <div className="panel flex flex-wrap items-center justify-between gap-2.5 border-primary/40 bg-gradient-to-r from-primary/12 via-card to-card px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <span className="size-2 rounded-full bg-emerald-400" />
            <CalendarClock className="size-3.5" />
            数据已更新至 {latestUpdated || "最新"}
          </span>
          <span className="hidden text-border sm:inline">|</span>
          <span className="text-muted-foreground">
            共收录 <strong className="text-foreground">{totalEntries}</strong> 款掌机移植、汉化与重制 ·{" "}
            <strong className="text-foreground">{counts.videos}</strong> 条 B 站实测视频 ·{" "}
            <strong className="text-foreground">{counts.devices}</strong> 款机型
          </span>
        </div>
        <Link
          href="/games?sort=%E6%9C%80%E6%96%B0%E6%9B%B4%E6%96%B0"
          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary/15 px-2.5 py-1 font-medium text-primary hover:bg-primary hover:text-primary-foreground"
        >
          查看最新上架 →
        </Link>
      </div>

      {/* Steam-style Hero Spotlight + Right Curated Picks */}
      {spotlight ? (
        <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Link
            href={spotlight.href}
            className="group panel relative min-h-[210px] overflow-hidden lg:min-h-[280px]"
          >
            <div
              className="capsule-art absolute inset-0"
              style={{ ["--capsule-from" as string]: "#24342d", ["--capsule-to" as string]: "#111815" }}
            />
            <CoverImage
              src={spotlight.coverUrl || spotlightCover || undefined}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/55 to-black/20 lg:bg-gradient-to-r lg:from-black/88 lg:via-black/50 lg:to-black/15" />
            <div className="relative flex h-full min-h-[210px] flex-col justify-end p-5 lg:min-h-[280px] lg:justify-between lg:p-7">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  <Sparkles className="size-3" />
                  本期精选主推
                </span>
                <span className="text-xs font-medium text-primary/95">{spotlight.kicker}</span>
              </div>
              <div className="mt-3">
                <h1 className="text-2xl font-semibold leading-tight text-foreground lg:text-4xl">
                  {spotlight.title}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-foreground/85 line-clamp-2">
                  {spotlight.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <StatusBadge
                    status={spotlight.status as "实测可玩" | "官方收录" | "需调优" | "已发布" | "更新维护" | "测试中" | "试玩版"}
                  />
                  <span className="rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground">
                    进入详情与实测 →
                  </span>
                </div>
              </div>
            </div>
          </Link>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {queue.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group panel flex items-center gap-3 p-3 transition hover:border-primary/50"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md border border-border/60 bg-secondary">
                  <CoverImage
                    src={item.coverUrl || undefined}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-primary">{item.kicker}</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-foreground group-hover:text-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-4 text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4 Quick Entry Hub Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <HubCard href="/ports" title="移植区" count={`${counts.ports} 条`} text="PortMaster、原厂移植与 PC 掌机" />
        <HubCard href="/hans" title="汉化组" count={`${counts.hansEntries} 条`} text={`${counts.hansGroups} 个组别与多平台汉化`} />
        <HubCard href="/remakes" title="重制区" count={`${counts.remakes ?? 0} 条`} text="民间重制、HD-2D 与高清纹理翻新" />
        <HubCard href="/devices" title="机型库" count={`${counts.devices} 台`} text="按系统与双屏对比选机" />
      </section>

      {/* Steam-style Browse by Genre */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">按游戏类型逛</h2>
          <Link href="/games" className="text-sm text-primary hover:text-foreground">
            进入全部游戏库 →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(genreCounts ?? [])
            .filter((g) => g.name !== "其他佳作")
            .map((g) => (
              <Link
                key={g.name}
                href={`/games?genre=${encodeURIComponent(g.name)}`}
                className="panel flex items-center justify-between gap-2 px-3.5 py-3 transition hover:border-primary/50"
              >
                <span className="truncate text-sm font-medium text-foreground">{g.name}</span>
                <span className="shrink-0 text-xs font-medium text-primary">{g.count}</span>
              </Link>
            ))}
        </div>
      </section>

      {/* Featured Ports */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">精选移植</h2>
          <Link href="/ports" className="text-sm text-primary hover:text-foreground">
            进入移植区 →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pickedPorts.slice(0, 6).map((port) => (
            <Capsule
              key={port.slug}
              href={`/ports/${port.slug}`}
              title={port.title}
              subtitle={port.kind}
              meta={port.status}
              mark={port.originalTitle}
              artKey={port.slug}
              coverUrl={port.coverUrl || undefined}
            />
          ))}
        </div>
      </section>

      {/* Featured Hans */}
      {pickedHans.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="section-title text-foreground">精选汉化新作</h2>
            <Link href="/hans" className="text-sm text-primary hover:text-foreground">
              进入汉化组 →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pickedHans.slice(0, 6).map((entry) => (
              <Capsule
                key={entry.slug}
                href={`/hans/${entry.slug}`}
                title={entry.title}
                subtitle={entry.subtitle}
                meta={entry.status}
                mark={entry.kind}
                artKey={entry.slug}
                coverUrl={entry.coverUrl || undefined}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Featured Remakes */}
      {pickedRemakes && pickedRemakes.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="section-title text-foreground">精选重制</h2>
            <Link href="/remakes" className="text-sm text-primary hover:text-foreground">
              进入重制区 →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pickedRemakes.slice(0, 6).map((entry) => (
              <Capsule
                key={entry.slug}
                href={`/remakes/${entry.slug}`}
                title={entry.title}
                subtitle={entry.subtitle}
                meta={entry.status}
                mark={entry.kind}
                artKey={entry.slug}
                coverUrl={entry.coverUrl || undefined}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Popular Handhelds Quick Jump */}
      {hotDevices && hotDevices.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="section-title inline-flex items-center gap-1.5 text-foreground">
              <Flame className="size-4 text-primary" />
              按热门掌机直达
            </h2>
            <Link href="/devices" className="text-sm text-primary hover:text-foreground">
              全部 {counts.devices} 款机型 →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {hotDevices.map((dev) => (
              <Link
                key={dev.slug}
                href={`/devices/${dev.slug}`}
                className="panel flex flex-col justify-between gap-1 px-3.5 py-3 transition hover:border-primary/50"
              >
                <p className="truncate text-sm font-semibold text-foreground">{dev.name}</p>
                <p className="text-xs text-muted-foreground">
                  移植 <span className="text-primary">{dev.ports}</span> · 汉化{" "}
                  <span className="text-primary">{dev.hans}</span>
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Latest Updates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title text-foreground">最近更新动态</h2>
          <Link
            href="/games?sort=%E6%9C%80%E6%96%B0%E6%9B%B4%E6%96%B0"
            className="text-sm text-primary hover:text-foreground"
          >
            全部最新上架 →
          </Link>
        </div>
        <div className="panel divide-y divide-border">
          {recent.map((item) => {
            const href = item.isHans ? `/hans/${item.slug}` : `/ports/${item.slug}`;
            const section = item.isHans ? "汉化组" : "移植区";
            return (
              <Link
                key={item.slug}
                href={href}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-secondary"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      item.isHans
                        ? "border border-border bg-secondary text-foreground"
                        : "bg-primary/15 text-primary"
                    }`}
                  >
                    {section}
                  </span>
                  <p className="truncate font-medium text-foreground">{item.title}</p>
                </div>
                <p className="shrink-0 text-xs text-primary">{item.updated}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToyActions />
      </div>
    </div>
  );
}

function HubCard({
  href,
  title,
  count,
  text,
}: {
  href: string;
  title: string;
  count: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="panel hub-card flex flex-col justify-between gap-1 px-3.5 py-3 hover:border-primary/40 sm:px-4 sm:py-3.5"
    >
      <div className="flex items-baseline justify-between gap-1.5">
        <p className="whitespace-nowrap font-semibold text-foreground">{title}</p>
        <span className="whitespace-nowrap text-xs font-medium text-primary">{count}</span>
      </div>
      <p className="line-clamp-1 text-xs text-muted-foreground">{text}</p>
    </Link>
  );
}
