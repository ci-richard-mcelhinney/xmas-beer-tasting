import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBeers } from "@/lib/beers";
import { findPersonByToken, people } from "@/lib/people";
import { getRatingsFor } from "@/lib/ratings";
import { BeerImage } from "@/components/BeerImage";
import { RatingButtons } from "@/components/RatingButtons";

export async function generateStaticParams() {
  const beers = await getBeers();
  return people.flatMap((p) =>
    beers.map((b) => ({ token: p.token, n: String(b.number) })),
  );
}

export default async function BeerPage({ params }: PageProps<"/t/[token]/beer/[n]">) {
  const { token, n } = await params;
  const person = findPersonByToken(token);
  const beers = await getBeers();
  const beer = beers.find((b) => String(b.number) === n);
  if (!person || !beer) notFound();

  const isLast = beer.number === beers.length;
  const ratingProps = { token, beerNumber: beer.number, isLast };

  return (
    <>
      <div className="link-row">
        {beer.number > 1 ? (
          <Link href={`/t/${token}/beer/${beer.number - 1}`}>← Beer {beer.number - 1}</Link>
        ) : (
          <Link href={`/t/${token}`}>← Welcome</Link>
        )}
        <div className="progress" aria-label={`Beer ${beer.number} of ${beers.length}`}>
          {beers.map((b) => (
            <span
              key={b.number}
              className={
                b.number === beer.number ? "current" : b.number < beer.number ? "done" : ""
              }
            />
          ))}
        </div>
      </div>

      <article className="card beer-card">
        <BeerImage beer={beer} className="beer-photo" priority />
        <div className="body">
          <div className="eyebrow">
            Beer {beer.number} of {beers.length}
          </div>
          <h1 className="beer-name">{beer.name}</h1>
          {beer.brewery && <div className="muted">{beer.brewery}</div>}
          <div className="chips">
            {beer.style && <span className="chip">{beer.style}</span>}
            {beer.abv != null && <span className="chip">{beer.abv}% ABV</span>}
          </div>
          <div className="notes" dangerouslySetInnerHTML={{ __html: beer.notesHtml }} />
        </div>
      </article>

      <section className="card">
        <h2 className="rating-title">What did you think?</h2>
        <Suspense fallback={<RatingButtons {...ratingProps} />}>
          <CurrentRating personId={person.id} {...ratingProps} />
        </Suspense>
      </section>
    </>
  );
}

/** Pre-selects the taster's existing rating if they come back to a beer. */
async function CurrentRating({
  personId,
  ...props
}: {
  personId: string;
  token: string;
  beerNumber: number;
  isLast: boolean;
}) {
  const mine = await getRatingsFor(personId);
  return <RatingButtons key={mine[props.beerNumber] ?? 0} current={mine[props.beerNumber]} {...props} />;
}
