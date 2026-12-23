"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { getBeers } from "@/lib/beers";
import { findPersonByToken } from "@/lib/people";
import { clearAllRatings, getAllRatings, saveRating } from "@/lib/ratings";
import { nextUnrated } from "@/lib/results";
import { isAdminKey } from "@/lib/admin";

export async function rateBeer(token: string, beerNumber: number, score: number) {
  const person = findPersonByToken(token);
  if (!person) throw new Error("Unknown taster");

  const beers = await getBeers();
  if (!beers.some((b) => b.number === beerNumber)) throw new Error("Unknown beer");
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    throw new Error("Rating must be 1 to 5");
  }

  await saveRating(person.id, beerNumber, score);

  // Move on to the next beer they haven't rated, or the summary when done.
  const ratings = await getAllRatings();
  const next =
    beers.find((b) => b.number > beerNumber && ratings[person.id]?.[b.number] == null) ??
    nextUnrated(person, beers, ratings);
  redirect(next ? `/t/${token}/beer/${next.number}` : `/t/${token}/summary`);
}

export async function resetAllRatings(adminKey: string) {
  if (!isAdminKey(adminKey)) throw new Error("Not allowed");
  await clearAllRatings();
  refresh();
}
