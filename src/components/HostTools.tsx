"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { resetAllRatings } from "@/app/actions";

export function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const url = `${origin}${path}`;

  return (
    <div className="copy-field">
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export function ResetButton({ adminKey }: { adminKey: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="btn danger"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete ALL ratings for everyone? This can't be undone.")) return;
        startTransition(() => resetAllRatings(adminKey));
      }}
    >
      {pending ? "Clearing…" : "Clear all ratings"}
    </button>
  );
}
