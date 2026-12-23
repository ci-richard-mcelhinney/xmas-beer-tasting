import type { Beer } from "./beers";
import type { Person } from "./people";
import type { AllRatings } from "./ratings";

export type BeerResult = {
  beer: Beer;
  total: number;
  max: number;
  votes: { person: Person; score: number | undefined }[];
};

export function hasFinished(
  person: Person,
  beers: Beer[],
  ratings: AllRatings,
) {
  return beers.every((b) => ratings[person.id]?.[b.number] != null);
}

/** First beer this person hasn't rated yet, or undefined if all done. */
export function nextUnrated(person: Person, beers: Beer[], ratings: AllRatings) {
  return beers.find((b) => ratings[person.id]?.[b.number] == null);
}

/** Beers ranked by total score (highest first), plus the winner(s). Ties share the win. */
export function computeResults(
  people: Person[],
  beers: Beer[],
  ratings: AllRatings,
) {
  const results: BeerResult[] = beers.map((beer) => {
    const votes = people.map((person) => ({
      person,
      score: ratings[person.id]?.[beer.number],
    }));
    return {
      beer,
      votes,
      total: votes.reduce((sum, v) => sum + (v.score ?? 0), 0),
      max: people.length * 5,
    };
  });
  const ranked = [...results].sort(
    (a, b) => b.total - a.total || a.beer.number - b.beer.number,
  );
  const top = ranked[0]?.total ?? 0;
  const winners = ranked.filter((r) => r.total === top);
  return { ranked, winners };
}
