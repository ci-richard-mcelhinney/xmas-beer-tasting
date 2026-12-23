import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getBeers } from "@/lib/beers";
import { people } from "@/lib/people";
import { getAllRatings, storageStatus, type AllRatings } from "@/lib/ratings";
import { isAdminKey } from "@/lib/admin";
import { CopyLink, ResetButton } from "@/components/HostTools";
import { AutoRefresh } from "@/components/AutoRefresh";

export default function AdminPage({ params }: PageProps<"/admin/[key]">) {
  return (
    <>
      <div className="hero">
        <div className="eyebrow">Host page</div>
        <h1>Tasting control 🎅</h1>
      </div>
      <Suspense fallback={<div className="card skeleton">Loading…</div>}>
        <HostPanel params={params} />
      </Suspense>
    </>
  );
}

async function HostPanel({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isAdminKey(key)) notFound();
  const [beers, ratings, storage] = await Promise.all([
    getBeers(),
    getAllRatings().catch(() => ({}) as AllRatings),
    storageStatus(),
  ]);

  return (
    <>
      <AutoRefresh seconds={10} />
      <div
        className="card"
        style={storage === "redis" || storage === "local" ? undefined : { border: "3px solid var(--berry)" }}
      >
        <strong>Ratings storage: </strong>
        {
          {
            redis: "✅ Connected (Upstash Redis)",
            local: "💻 Local file (development)",
            missing:
              "❌ Not connected. Connect Upstash Redis to this project in Vercel, then redeploy.",
            unreachable:
              "⚠️ Configured but not responding. Check the Upstash database in Vercel.",
          }[storage]
        }
      </div>
      <div className="card">
        <h2>Personal links</h2>
        <p className="muted">Send each person their own link.</p>
        <ul className="rows">
          {people.map((p) => {
            const count = beers.filter((b) => ratings[p.id]?.[b.number] != null).length;
            return (
              <li key={p.id} style={{ display: "block" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="title">{p.name}</span>
                  <span className="muted">
                    {count} of {beers.length} rated
                  </span>
                </div>
                <CopyLink path={`/t/${p.token}`} />
              </li>
            );
          })}
        </ul>
      </div>
      <div className="card stack">
        <h2>Reset</h2>
        <p className="muted">Clears every rating, e.g. after a test run.</p>
        <ResetButton adminKey={key} />
      </div>
    </>
  );
}
