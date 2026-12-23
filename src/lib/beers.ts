import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { cacheLife } from "next/cache";

export type Beer = {
  /** 1-based position in the tasting order. Ratings are stored against this. */
  number: number;
  name: string;
  brewery?: string;
  style?: string;
  abv?: number;
  image?: string;
  notesHtml: string;
};

const BEERS_DIR = path.join(process.cwd(), "content", "beers");

/**
 * Reads every markdown file in content/beers, ordered by file name
 * (so "1-…", "2-…" etc. sets the tasting order).
 */
export async function getBeers(): Promise<Beer[]> {
  "use cache";
  // Deployed: the files never change, so cache forever.
  // Developing: re-read the files about every second, so edits show on reload.
  if (process.env.NODE_ENV === "development") {
    cacheLife({ stale: 30, revalidate: 1, expire: 60 });
  } else {
    cacheLife("max");
  }

  const files = (await fs.readdir(BEERS_DIR))
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return Promise.all(
    files.map(async (file, i) => {
      const raw = await fs.readFile(path.join(BEERS_DIR, file), "utf8");
      const { data, content } = matter(raw);
      return {
        number: i + 1,
        name: String(data.name ?? file.replace(/\.md$/, "")),
        brewery: data.brewery ? String(data.brewery) : undefined,
        style: data.style ? String(data.style) : undefined,
        abv: data.abv != null ? Number(data.abv) : undefined,
        image: data.image ? String(data.image) : undefined,
        notesHtml: marked.parse(content, { async: false }),
      };
    }),
  );
}

export async function getBeer(number: number): Promise<Beer | undefined> {
  const beers = await getBeers();
  return beers.find((b) => b.number === number);
}
