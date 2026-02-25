// src/constants/sections.ts
import { Song } from "@/types/Song";

export interface SectionConfig {
  key: string;
  title: string;
  filter: (song: Song) => boolean; // mỗi phần tử song → boolean
}

export const SECTIONS: SectionConfig[] = [
  {
    key: "top-trending",
    title: "🔥 Top Trending",
    filter: (s) => s.genres?.includes("top-trending"),
  },
  {
    key: "new-release",
    title: "🆕 Mới phát hành",
    filter: (s) => s.genres?.includes("new-release"),
  },
  {
    key: "vietnam",
    title: "🇻🇳 Nhạc Việt",
    filter: (s) => s.genres?.includes("vietnam"),
  },
  {
    key: "us-uk",
    title: "🇺🇸 Nhạc US-UK",
    filter: (s) => s.genres?.includes("us-uk"),
  },
  {
    key: "ost",
    title: "🎬 OST (Original Soundtrack)",
    filter: (s) => s.genres?.includes("ost"),
  },
  {
    key: "tet",
    title: "🧧 Nhạc Tết",
    filter: (s) => s.genres?.includes("tet"),
  },
  {
    key: "christmas",
    title: "🎄 Nhạc Giáng Sinh",
    filter: (s) => s.genres?.includes("christmas"),
  },
];

