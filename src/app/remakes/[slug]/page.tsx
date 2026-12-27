import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRemake, remakes } from "@/data/catalog";
import { RemakeDetailView } from "@/views/remake-detail";

export function generateStaticParams() {
  return remakes.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = getRemake(slug);
  if (!entry) return { title: "未找到重制条目" };
  return {
    title: `${entry.title} · 重制区 · 掌机巷`,
    description: entry.summary,
  };
}

export default async function RemakeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getRemake(slug);
  if (!entry) notFound();
  return <RemakeDetailView entry={entry} />;
}
