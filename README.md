# 🎄 Christmas Beer Tasting 🍺

A mobile-first web app for a five-person beer tasting. Each person opens their
own personal link, gets a Christmas welcome, works through the beers one at a
time (photo + tasting notes + a 1–5 rating), sees a summary of their own
ratings, then the group results with the overall winner.

Built with Next.js. Ratings are stored in Upstash Redis when deployed, and in
`.data/ratings.json` when running locally.

## Editing the content

| What | Where |
| --- | --- |
| Names & personal links | `content/people.ts` |
| Beers & tasting notes | `content/beers/*.md` (one markdown file per beer) |
| Beer photos | `public/beers/` |

### Beers

Each beer is a markdown file. The **file name sets the tasting order**
(`1-…`, `2-…`, `3-…`, `4-…`). Add or remove files to change the number of
beers.

```markdown
---
name: Winter Warmer
brewery: Some Brewery
style: Winter Ale
abv: 6.5
image: /beers/winter-warmer.jpg
---

Intro sentence about the beer.

## Look
...

## Smell
...
```

Everything below the `---` block is ordinary markdown and appears as the
tasting notes. Put photos in `public/beers/` and reference them as
`/beers/<file>`. Square-ish photos look best.

> Ratings are stored by beer **position** (beer 1, beer 2…), so don't reorder
> the beers once people have started rating.

### People

Edit `name` in `content/people.ts`. Each person's link is
`https://<your-site>/t/<token>`. Keep the GitHub repo **private**, because the
tokens are what stop people voting as each other.

## Host page

`/admin/<ADMIN_KEY>` shows everyone's personal link (with a copy button), how
far each person has got, and a button to clear all ratings (e.g. after a test
run). Locally the key is `dev`: http://localhost:3000/admin/dev

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000/admin/dev to get the personal links.

## Deploying (Vercel + Upstash Redis)

One-time setup:

1. **Push to GitHub.** Create a *private* repo on GitHub and push this
   project to it.
2. **Import to Vercel.** Sign in to https://vercel.com with GitHub, choose
   *Add New → Project*, and import the repo. The defaults are fine.
3. **Add storage.** In the Vercel project go to *Storage* (or *Marketplace*),
   add **Upstash → Redis** (free plan) and connect it to the project. This sets
   the `KV_REST_API_URL` / `KV_REST_API_TOKEN` environment variables
   automatically.
4. **Set the host key.** In *Settings → Environment Variables* add
   `ADMIN_KEY` with a secret value of your choice.
5. **Redeploy** (*Deployments → … → Redeploy*) so the new variables are used.

From then on, every `git push` to `main` deploys automatically.

Rating flow: tapping an emoji selects a score, then "Save & next beer"
confirms it (so a stray tap doesn't skip a beer). People can go back and change
a rating at any time. Group results stay hidden until all five people have rated
every beer, and the waiting page refreshes itself. Ties share the win.
