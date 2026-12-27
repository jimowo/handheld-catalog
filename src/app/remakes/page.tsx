import type { Metadata } from "next";
import { BrowseRemakes } from "@/components/browse-remakes";

export const metadata: Metadata = {
  title: "重制区 · 掌机巷",
  description: "民间重制、HD-2D / 3D 翻新、高清纹理与开源复刻作品目录。",
};

export default function RemakesPage() {
  return <BrowseRemakes />;
}
