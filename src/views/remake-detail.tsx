import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { StatusBadge } from "@/components/status-badge";
import { SideFact, StoreDetail, VideoGallery } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import {
  getDevice,
  relatedCrossEntries,
  remakeCover,
  remakes,
  remakeTags,
  type RemakeEntry,
} from "@/data/catalog";

export function RemakeDetailView({ entry }: { entry: RemakeEntry }) {
  const crossRelated = relatedCrossEntries(entry.title, `/remakes/${entry.slug}`, 6);
  const fallbackRelated =
    crossRelated.length > 0
      ? []
      : remakes
          .filter(
            (item) =>
              item.slug !== entry.slug &&
              (item.genres ?? []).some((g) => (entry.genres ?? []).includes(g)),
          )
          .slice(0, 3);

  return (
    <StoreDetail
      backHref="/remakes"
      backLabel="返回重制区"
      kicker={`重制区 · ${entry.kind}`}
      title={entry.title}
      subtitle={entry.creator ? `作者 / 演示：${entry.creator}` : entry.kind}
      summary={entry.summary}
      coverUrl={entry.videos.length > 0 ? undefined : remakeCover(entry)}
      favoriteKey={`remake:${entry.slug}`}
      badges={
        <>
          <StatusBadge status={entry.status} />
          <Badge variant="outline">{entry.kind}</Badge>
          {entry.dualScreenRelevant ? <Badge variant="secondary">双屏</Badge> : null}
          {(entry.genres ?? []).map((g) => (
            <Link key={g} href={`/games?genre=${encodeURIComponent(g)}`}>
              <Badge variant="secondary" className="hover:border-primary/50">
                {g}
              </Badge>
            </Link>
          ))}
        </>
      }
      media={
        <VideoGallery
          videos={entry.videos}
          empty="该重制作品目前以公开图文动态为主，实机演示视频待补充。"
        />
      }
      sidebar={
        <>
          <SideFact label="重制形态" value={entry.kind} />
          <SideFact label="作者 / UP" value={entry.creator || "民间开发者"} />
          <SideFact label="适用平台" value={entry.systems.join("、")} />
          <SideFact
            label="相关机型"
            value={
              <div className="flex flex-wrap gap-2">
                {entry.deviceSlugs.slice(0, 12).map((deviceSlug) => {
                  const device = getDevice(deviceSlug);
                  if (!device) return null;
                  return (
                    <Link
                      key={device.slug}
                      href={`/devices/${device.slug}`}
                      className="text-primary hover:text-foreground"
                    >
                      {device.name}
                    </Link>
                  );
                })}
              </div>
            }
          />
          <SideFact label="资料更新" value={entry.updated} />
        </>
      }
      about={
        <section className="panel space-y-3 p-5">
          <h2 className="section-title text-foreground">关于此重制条目</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            本条目收录自 B 站公开的民间重制、HD-2D 翻新、高清纹理或开源复刻实机视频，仅整理作品信息与原视频出处，方便玩家按平台与类型检索；具体版本更新与运行说明请以原视频及作者动态为准。
          </p>
        </section>
      }
      tags={remakeTags(entry)}
      related={
        <div className="grid gap-3 sm:grid-cols-3">
          {crossRelated.length > 0
            ? crossRelated.map((item) => (
                <Capsule
                  key={item.href}
                  href={item.href}
                  title={item.title}
                  subtitle={`${item.badge} · ${item.sub}`}
                  meta={item.badge}
                  mark={item.sub}
                  artKey={item.artKey}
                  coverUrl={item.coverUrl}
                />
              ))
            : fallbackRelated.map((item) => (
                <Capsule
                  key={item.slug}
                  href={`/remakes/${item.slug}`}
                  title={item.title}
                  subtitle={item.kind}
                  meta={item.status}
                  mark={item.kind}
                  artKey={item.slug}
                  coverUrl={remakeCover(item)}
                />
              ))}
        </div>
      }
    />
  );
}
