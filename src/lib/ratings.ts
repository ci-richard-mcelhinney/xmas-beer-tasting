import fs from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { Redis } from "@upstash/redis";

/**
 * Ratings storage.
 *
 * - Deployed: Upstash Redis (added through the Vercel Marketplace, which sets
 *   KV_REST_API_URL / KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL / _TOKEN).
 * - Local development without those env vars: a JSON file in .data/.
 *
 * All ratings live in one Redis hash, field "<personId>:<beerNumber>" -> 1..5.
 */

/** ratings[personId][beerNumber] = score */
export type AllRatings = Record<string, Record<number, number>>;

const HASH_KEY = "xmas-beer-tasting:ratings";

const redisUrl =
  process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({ url: redisUrl, token: redisToken })
    : null;

if (!redis && process.env.VERCEL) {
  console.error(
    "No Redis configured: add Upstash Redis to this Vercel project so ratings can be saved.",
  );
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "ratings.json");

async function readRaw(): Promise<Record<string, unknown>> {
  if (redis) return (await redis.hgetall(HASH_KEY)) ?? {};
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeLocal(data: Record<string, unknown>) {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2));
}

export async function getAllRatings(): Promise<AllRatings> {
  // Ratings must always be fresh: never prerender or cache this read.
  await connection();
  const raw = await readRaw();
  const result: AllRatings = {};
  for (const [field, value] of Object.entries(raw)) {
    const [personId, beer] = field.split(":");
    const score = Number(value);
    if (!personId || !beer || !(score >= 1 && score <= 5)) continue;
    (result[personId] ??= {})[Number(beer)] = score;
  }
  return result;
}

export async function getRatingsFor(personId: string) {
  return (await getAllRatings())[personId] ?? {};
}

export async function saveRating(
  personId: string,
  beerNumber: number,
  score: number,
) {
  const field = `${personId}:${beerNumber}`;
  if (redis) {
    await redis.hset(HASH_KEY, { [field]: score });
    return;
  }
  const data = await readRaw();
  data[field] = score;
  await writeLocal(data);
}

export async function clearAllRatings() {
  if (redis) {
    await redis.del(HASH_KEY);
    return;
  }
  await writeLocal({});
}
