import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBeers } from "@/lib/beers";
import { findPersonByToken, people, type Person } from "@/lib/people";
import { getRatingsFor } from "@/lib/ratings";
import { scaleFor } from "@/lib/scale";
import { BeerImage } from "@/components/BeerImage";

export function generateStaticParams() {
  return people.map((p) => ({ token: p.token }));
}

export default async function SummaryPage({ params }: PageProps<"/t/[token]/summary">) {
  const { token } = await params;
  const person = findPersonByToken(token);
  if (!person) notFound();

  return (
    <>
      <div className="hero">
        <div className="eyebrow">Your verdict</div>
        <h1>Nicely done, {person.name}! 🎅</h1>
        <p>Here&apos;s how you rated each beer.</p>
      </div>
      <Suspense fallback={<div className="card skeleton">Loading your ratings…</div>}>
        <MyRatings person={person} />
      </Suspense>
    </>
  );
}

async function MyRatings({ person }: { person: Person }) {
  const [beers, mine] = await Promise.all([getBeers(), getRatingsFor(person.id)]);
  const missing = beers.filter((b) => mine[b.number] == null);

  return (
    <>
      <div className="card">
        <ul className="rows">
          {beers.map((beer) => {
            const s = scaleFor(mine[beer.number]);
            return (
              <li key={beer.number}>
                <BeerImage beer={beer} className="thumb" size={104} />
                <div className="grow">
                  <div className="title">{beer.name}</div>
                  <Link href={`/t/${person.token}/beer/${beer.number}`} className="muted">
                    {s ? `${s.score}/5 · ${s.label}` : "Not rated yet – rate it"}
                  </Link>
                </div>
                <span className="big-emoji" aria-hidden="true">
                  {s?.emoji ?? "❔"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card stack">
        {missing.length > 0 ? (
          <>
            <p className="center">
              You&apos;ve still got {missing.length} beer{missing.length > 1 ? "s" : ""} to rate.
            </p>
            <Link href={`/t/${person.token}/beer/${missing[0].number}`} className="btn">
              Rate beer {missing[0].number} →
            </Link>
          </>
        ) : (
          <>
            <p className="center muted">Tap a beer above if you want to change a rating.</p>
            <Link href={`/t/${person.token}/results`} className="btn">
              See how everyone rated 🏆
            </Link>
          </>
        )}
      </div>
    </>
  );
}
