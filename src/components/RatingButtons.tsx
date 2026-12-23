"use client";

import { useState, useTransition } from "react";
import { rateBeer } from "@/app/actions";
import { SCALE, scaleFor } from "@/lib/scale";

export function RatingButtons({
  token,
  beerNumber,
  current,
  isLast,
}: {
  token: string;
  beerNumber: number;
  current?: number;
  isLast: boolean;
}) {
  const [selected, setSelected] = useState<number | undefined>(current);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function submit() {
    if (!selected) return;
    setError(undefined);
    startTransition(async () => {
      try {
        await rateBeer(token, beerNumber, selected);
      } catch {
        setError("Couldn't save your rating. Please try again.");
      }
    });
  }

  return (
    <div>
      <div className="scale" role="group" aria-label="Your rating">
        {SCALE.map((s) => (
          <button
            key={s.score}
            type="button"
            aria-pressed={selected === s.score}
            aria-label={`${s.score}: ${s.label}`}
            onClick={() => setSelected(s.score)}
            disabled={pending}
          >
            <span className="emoji">{s.emoji}</span>
            <span className="num">{s.score}</span>
          </button>
        ))}
      </div>
      <div className="scale-ends">
        <span>Strongly disliked</span>
        <span>Loved it</span>
      </div>
      <div className="scale-label" aria-live="polite">
        {scaleFor(selected)?.label ?? "\u00a0"}
      </div>
      <button
        type="button"
        className="btn"
        onClick={submit}
        disabled={!selected || pending}
      >
        {pending
          ? "Saving…"
          : isLast
            ? "Save & see my summary →"
            : "Save & next beer →"}
      </button>
      {error && (
        <p className="center" style={{ color: "var(--berry)" }}>
          {error}
        </p>
      )}
    </div>
  );
}
