import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBeers } from "@/lib/beers";
import { findPersonByToken, people, type Person } from "@/lib/people";
import { getAllRatings } from "@/lib/ratings";
import { computeResults, hasFinished } from "@/lib/results";
import { scaleFor } from "@/lib/scale";
import { BeerImage } from "@/components/BeerImage";
import { AutoRefresh } from "@/components/AutoRefresh";

export function generateStaticParams() {
  return people.map((p) => ({ token: p.token }));
}

export default async function ResultsPage({ params }: PageProps<"/t/[token]/results">) {
  const { token } = await params;
  const person = findPersonByToken(token);
  if (!person) notFound();

  return (
    <>
      <div className="link-row">
        <Link href={`/t/${token}/summary`}>← My ratings</Link>
      </div>
      <Suspense fallback={<div className="card skeleton">Counting the votes…</div>}>
        <Results me={person} />
      </Suspense>
    </>
  );
}

async function Results({ me }: { me: Person }) {
  const [beers, ratings] = await Promise.all([getBeers(), getAllRatings()]);
  const waitingOn = people.filter((p) => !hasFinished(p, beers, ratings));

  // Keep everyone's scores hidden until all five have finished.
  if (waitingOn.length > 0) {
    return (
      <>
        <AutoRefresh seconds={5} />
        <div className="hero">
          <div className="eyebrow">The results</div>
          <h1>Not everyone&apos;s finished yet ⏳</h1>
          <p>Results appear as soon as all {people.length} tasters have rated every beer.</p>
        </div>
        <div className="card">
          <ul className="rows waiting">
            {people.map((p) => {
              const count = beers.filter((b) => ratings[p.id]?.[b.number] != null).length;
              const done = count === beers.length;
              return (
                <li key={p.id}>
                  <span className="big-emoji" aria-hidden="true">
                    {done ? "✅" : "🍺"}
                  </span>
                  <div className="grow title">
                    {p.name}
                    {p.id === me.id ? " (you)" : ""}
                  </div>
                  <span className="status muted">
                    {done ? "Done" : `${count} of ${beers.length}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="center" style={{ color: "var(--cream)", opacity: 0.75 }}>
          This page updates by itself.
        </p>
      </>
    );
  }

  const { ranked, winners } = computeResults(people, beers, ratings);
  const isTie = winners.length > 1;

  return (
    <>
      <div className="hero">
        <div className="eyebrow">The results</div>
        <h1>{isTie ? "It's a tie! 🎉" : "And the winner is… 🎉"}</h1>
      </div>

      {winners.map((w) => (
        <div key={w.beer.number} className="card winner">
          <div className="trophy">🏆</div>
          <BeerImage beer={w.beer} className="thumb" size={240} />
          <h2>{w.beer.name}</h2>
          <div className="score-big">
            {w.total}
            <span className="muted" style={{ fontSize: "1.1rem" }}>
              {" "}
              / {w.max}
            </span>
          </div>
          <div className="muted">{isTie ? "Joint favourite" : "Most popular beer"}</div>
        </div>
      ))}

      <div className="card">
        <h2>Full scoreboard</h2>
        {ranked.map((r) => {
          const rank = ranked.findIndex((x) => x.total === r.total) + 1;
          return (
            <div key={r.beer.number} className="result-row">
              <div className="result-head">
                <span className="rank">{rank}</span>
                <BeerImage beer={r.beer} className="thumb" size={104} />
                <div className="grow title">{r.beer.name}</div>
                <span className="total">
                  {r.total} <small>/ {r.max}</small>
                </span>
              </div>
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${(r.total / r.max) * 100}%` }} />
              </div>
              <div className="votes">
                {r.votes.map((v) => (
                  <span key={v.person.id} className={`vote${v.person.id === me.id ? " me" : ""}`}>
                    {v.person.id === me.id ? "You" : v.person.name} {scaleFor(v.score)?.emoji}{" "}
                    {v.score}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
