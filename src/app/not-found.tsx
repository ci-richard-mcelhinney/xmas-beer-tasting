import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="hero">
        <h1>Lost in the snow ❄️</h1>
      </div>
      <div className="card center stack">
        <p>We couldn&apos;t find that page. Check you&apos;re using the personal link you were sent.</p>
        <Link href="/" className="btn secondary on-card">
          Home
        </Link>
      </div>
    </>
  );
}
