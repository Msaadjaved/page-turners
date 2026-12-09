# Page Turners

A book club website: members browse books, read reviews and post their own.
Next.js 16 (App Router), React 19, TypeScript, Tailwind. See `PROPOSAL.md` for the full plan.

## Run it from a fresh clone

You need Node.js 24, npm and Docker Desktop (running). On Windows, use Git Bash
(or PowerShell, with `copy` instead of `cp`).

```bash
git clone https://github.com/Msaadjaved/page-turners.git
cd page-turners

docker compose up -d          # PostgreSQL 17 on localhost:5434
cp .env.example .env          # the DATABASE_URL of the local database
npm ci                        # installs the packages; postinstall runs prisma generate
npx prisma migrate deploy     # creates the tables from prisma/migrations
npm run reset-data            # fills them: 6 books, 4 reviews
npm run build                 # the build reads the database: it must be running
npm start                     # http://localhost:3000
```

`docker compose ps` must show the service `db` as `running` before the migration.
Without Docker, put the connection string of a hosted PostgreSQL (Neon, for example)
in `.env` and skip `docker compose up -d`.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run db:migrate` | `prisma migrate dev`: after a change of `prisma/schema.prisma` |
| `npm run reset-data` | `prisma db seed`: empties the tables, then inserts `data/seed/*.json` |
| `npm run lint` | ESLint |

The data layer waits 600 ms on purpose, so the loading states are visible.
`DEMO_LATENCY_MS=0` turns it off.

## Pages

| URL | Content | Rendering |
|---|---|---|
| `/` | Presentation of the club | Static (○) |
| `/books` | All books with their rating, genre filter (loaded from `GET /api/books`) | ISR, 60 s (○ 1m) |
| `/books/[slug]` | A book, its reviews, the review form, Helpful and Delete buttons | SSR (ƒ) |
| `/books/[slug]/edit` | Edit form, filled with the book, and a Delete button | SSR (ƒ) |
| `/books/new` | Add a book | Static shell (○), Client Component form |
| `/top-rated` | Books ranked by average rating | SSR (ƒ, `force-dynamic`) |

## API

Every error has the same shape: `{ "error": "message" }`, plus `"fields": { ... }` on a 409 or a 422.
A 500 never shows details (they are logged on the server).

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/books` | none. Optional `?genre=Fantasy` | 200, array of books with `averageRating` and `reviewCount` | 400 empty `genre` |
| POST | `/api/books` | `{ "title", "author", "genre", "year", "summary" }` | 201, the book, header `Location` | 400 bad JSON, 409 title already used, 422 invalid fields |
| GET | `/api/books/[slug]` | none | 200, the book | 400 bad slug, 404 unknown book |
| PUT | `/api/books/[slug]` | `{ "title", "author", "genre", "year", "summary" }` | 200, the book (the slug does not change) | 400, 404, 422 |
| DELETE | `/api/books/[slug]` | none | 204, its reviews are deleted too | 400, 404 |
| GET | `/api/books/[slug]/reviews` | none | 200, array of reviews, newest first | 400 bad slug, 404 unknown book |
| POST | `/api/books/[slug]/reviews` | `{ "reviewer", "rating", "comment" }` | 201, the review, header `Location` | 400 bad slug or JSON, 404 unknown book, 422 invalid fields |
| DELETE | `/api/books/[slug]/reviews/[reviewId]` | none | 204, empty body | 400 bad ids, 404 unknown book or review |
| POST | `/api/books/[slug]/reviews/[reviewId]/helpful` | none | 200, the review with its new `helpful` count | 400 bad ids, 404 unknown book or review |

Validation of a book: `title` 1 to 120 characters, `author` 2 to 80, `genre` 2 to 40,
`year` a whole number up to next year, `summary` 10 to 1000.
Validation of a review: `reviewer` 2 to 40 characters, `rating` a whole number from 1 to 5,
`comment` 10 to 500 characters.

The Client Components that call the API are `components/books-explorer.tsx`
(`GET /api/books`, genre filter) and `components/review-section.tsx`
(`GET`, `POST` and `DELETE` on the reviews, and Helpful), `components/book-form.tsx`
(`POST` and `PUT` on the books) and `components/delete-book-button.tsx` (`DELETE` on a book). Each one checks `res.ok` and shows the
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

# Helpful: one more, counted by the database
curl -i -X POST $U/the-hobbit/reviews/1/helpful      # 200, "helpful":5

# Books
curl -i $U/dune                                                                                     # 200
curl -i -X POST -H "$H" -d '{"title":"The Name of the Wind","author":"Patrick Rothfuss","genre":"Fantasy","year":2007,"summary":"Kvothe tells the story of how he became a legend."}' $U   # 201
curl -i -X POST -H "$H" -d '{"title":"The Name of the Wind","author":"Someone","genre":"Fantasy","year":2007,"summary":"Same title, so same slug."}' $U                                # 409
curl -i -X PUT -H "$H" -d '{"title":"The Name of the Wind","author":"Patrick Rothfuss","genre":"Fantasy","year":2007,"summary":"Day one of the Kingkiller Chronicle."}' $U/the-name-of-the-wind   # 200
curl -i -X DELETE $U/the-name-of-the-wind                                                           # 204
```

20 Helpful clicks at the same time all count (the count goes from 6 to 26):

```bash
seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w '%{http_code}\n' -X POST $U/1984/reviews/3/helpful | sort | uniq -c
curl -s $U/1984/reviews
```

`npm run reset-data` puts the sample data back after these tests.

## Data (milestone 3: PostgreSQL through Prisma)

* `prisma/schema.prisma`: two models.
  * `Book`: title, `slug` (`@unique`: it is in the URL, so two books cannot share it), author, genre, year, summary.
  * `Review`: reviewer, rating, comment, `helpful` counter, date, and its `book`.
    `onDelete: Cascade`: deleting a book deletes its reviews, which mean nothing without it.
* `prisma/migrations/`: the SQL that creates the tables, committed.
* `lib/prisma.ts`: the one Prisma Client of the app (`server-only`).
* `lib/books.ts` and `lib/reviews.ts`: the data layer, the only files that query the database.
  Prisma errors become values there: `P2025` (no such row) and `P2003` (unknown book) give
  `undefined` or `false`, so the routes answer 404. `P2002` (slug already used) gives 409.
* `helpful` is only changed with `increment`: one `UPDATE ... SET helpful = helpful + 1`.
* `data/seed/books.json`, `data/seed/reviews.json`: the sample data of `npm run reset-data`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Cannot find module '../generated/prisma/client'` | `npx prisma generate` |
| `ECONNREFUSED`, or the build fails with `Failed to collect page data` | The database is stopped: `docker compose up -d` |
| `The datasource.url property is required` | `cp .env.example .env` |
| `port is already allocated` | Change the first port in `compose.yaml` and the port in `.env` |
