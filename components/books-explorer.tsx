"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BookWithRating } from "@/lib/reviews";

// The genres of the sample data. A genre added with a new book joins the list
// as soon as the full list ("All genres") is loaded.
const START_GENRES = ["Classic", "Fantasy", "Mystery", "Romance", "Science Fiction"];

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; books: BookWithRating[] };

// Calls GET /api/books from the browser, with a genre filter.
// Renders the header and the grid as two siblings: globals.css styles them by position.
export default function BooksExplorer() {
  const [genre, setGenre] = useState("");
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [genres, setGenres] = useState(START_GENRES);

  useEffect(() => {
    // Ignore the answer of an older request if the genre changed meanwhile
    let ignore = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const query = genre ? `?genre=${encodeURIComponent(genre)}` : "";
        const res = await fetch(`/api/books${query}`);
        // fetch only throws when the request fails: check the status yourself
        if (!res.ok) {
          const body: { error?: string } = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `The API answered ${res.status}`);
        }
        const books: BookWithRating[] = await res.json();
        if (!ignore) {
          setState({ status: "done", books });
          if (!genre) setGenres([...new Set([...START_GENRES, ...books.map((b) => b.genre)])].sort());
        }
      } catch (err) {
        if (!ignore) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : "Network error",
          });
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [genre, attempt]);

  return (
    <>
      <div>
        <p>THE COLLECTION</p>
        <h1>Explore our books</h1>
        <p>Discover stories, explore different genres, and find your next favorite read.</p>

        <div className="filter">
          <label htmlFor="genre">Genre</label>
          <select id="genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      {state.status === "loading" && (
        <div role="status" className="state-message">
          Loading books...
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="state-message state-error">
          <p>The books could not be loaded: {state.message}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}

      {state.status === "done" &&
        (state.books.length === 0 ? (
          <div className="state-message">No book in this genre yet.</div>
        ) : (
          <div>
            {state.books.map((book) => (
              <article key={book.id}>
                <p>{book.genre}</p>
                <h2>{book.title}</h2>
                <p>By {book.author}</p>
                <p>Published in {book.year}</p>
                <p>
                  {book.averageRating === null
                    ? "No review yet"
                    : `★ ${book.averageRating} / 5 (${book.reviewCount} review${book.reviewCount > 1 ? "s" : ""})`}
                </p>
                <Link href={`/books/${book.slug}`}>View book details</Link>
              </article>
            ))}
          </div>
        ))}
    </>
  );
}
