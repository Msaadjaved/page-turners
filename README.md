# Page Turners

A book club website: members browse books, read reviews and post their own.
Next.js 16 (App Router), React 19, TypeScript, Tailwind. See `PROPOSAL.md` for the full plan.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3000
```

Production check: `npm run build`, then `npm start`.

The data layer waits 600 ms on purpose, so the loading states are visible.
`DEMO_LATENCY_MS=0 npm run dev` turns it off.

## API (milestone 2)

Every error has the same shape: `{ "error": "message" }`, plus `"fields": { ... }` on a 422.
A 500 never shows details (they are logged on the server).

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/books` | none. Optional `?genre=Fantasy` | 200, array of books with `averageRating` and `reviewCount` | 400 empty `genre` |
| GET | `/api/books/[slug]/reviews` | none | 200, array of reviews, newest first | 400 bad slug, 404 unknown book |
| POST | `/api/books/[slug]/reviews` | `{ "reviewer", "rating", "comment" }` | 201, the review, header `Location` | 400 bad slug or JSON, 404 unknown book, 422 invalid fields |
| DELETE | `/api/books/[slug]/reviews/[reviewId]` | none | 204, empty body | 400 bad ids, 404 unknown book or review |

Validation of a review: `reviewer` 2 to 40 characters, `rating` a whole number from 1 to 5,
`comment` 10 to 500 characters.

The Client Components that call the API are `components/books-explorer.tsx`
(`GET /api/books`, genre filter) and `components/review-section.tsx`
(`GET`, `POST` and `DELETE` on the reviews). Each one checks `res.ok` and shows the
loading, error and empty states. Server Components never fetch the API: they call `lib/`.

## Try it with curl

On Windows, run these in Git Bash (PowerShell handles the quotes differently).

```bash
H="Content-Type: application/json"; U=http://localhost:3000/api/books

# Read
curl -i $U
curl -s "$U?genre=Fantasy"
curl -i "$U?genre="                                   # 400
curl -s $U/the-hobbit/reviews

# Write
curl -i -X POST -H "$H" -d '{"reviewer":"Sam","rating":4,"comment":"Great adventure story."}' $U/the-hobbit/reviews   # 201
curl -i -X POST -H "$H" -d '{"reviewer":"S","rating":7}' $U/the-hobbit/reviews                                        # 422

# Delete (use the id returned by the POST)
curl -i -X DELETE $U/the-hobbit/reviews/5            # 204
curl -i -X DELETE $U/the-hobbit/reviews/5            # 404
```

## Data

* `data/books.ts`: the six books (milestone 1).
* `data/reviews.json`: the reviews, read and written by `lib/reviews.ts` (`server-only`).
  To go back to the sample data: `git checkout data/reviews.json`.
* Milestone 3 replaces the JSON file with Prisma: only `lib/reviews.ts` changes.
