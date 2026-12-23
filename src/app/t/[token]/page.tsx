import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBeers } from "@/lib/beers";
import { findPersonByToken, people, type Person } from "@/lib/people";
import { getAllRatings } from "@/lib/ratings";
import { nextUnrated } from "@/lib/results";

export function generateStaticParams() {
  return people.map((p) => ({ token: p.token }));
}

export default async function WelcomePage({ params }: PageProps<"/t/[token]">) {
  const { token } = await params;
  const person = findPersonByToken(token);
  if (!person) notFound();
  const beers = await getBeers();

  return (
    <>
      <div className="hero">
        <div className="eyebrow">Christmas Beer Tasting</div>
        <h1>
          Merry Christmas,
          <br />
          {person.name}! 🎄
        </h1>
      </div>

      <div className="card stack">
        <p>
          Welcome to our festive beer tasting! Tonight we&apos;ll work through{" "}
          <strong>{beers.length} beers</strong>, one at a time.
        </p>
        <p>
          For each one, take a look, have a sniff, read the tasting notes and
          take a sip. Then rate it from <strong>1</strong> (strongly
          disliked 🤢) to <strong>5</strong> (loved it 😍).
        </p>
        <p>
          When you&apos;re done you&apos;ll see your own scores, and then how
          everyone else voted. Cheers! 🍻
        </p>
        <Suspense
          fallback={
            <Link href={`/t/${token}/beer/1`} className="btn">
              Let&apos;s start 🍺
            </Link>
          }
        >
          <StartButton person={person} />
        </Suspense>
      </div>
    </>
  );
}

/** Sends returning tasters back to where they left off. */
async function StartButton({ person }: { person: Person }) {
  const [beers, ratings] = await Promise.all([getBeers(), getAllRatings()]);
  const next = nextUnrated(person, beers, ratings);
  const started = Object.keys(ratings[person.id] ?? {}).length > 0;

  if (!next) {
    return (
      <Link href={`/t/${person.token}/summary`} className="btn">
        See my ratings →
      </Link>
    );
  }
  return (
    <Link href={`/t/${person.token}/beer/${next.number}`} className="btn">
      {started ? `Carry on with beer ${next.number} →` : "Let's start 🍺"}
    </Link>
  );
}
