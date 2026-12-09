"use client";

import { useCallback, useEffect, useState } from "react";
import type { Review } from "@/lib/reviews";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; reviews: Review[] };

type ApiError = { error?: string; fields?: Record<string, string> };

// Reads, posts and deletes the reviews of one book through the API
export default function ReviewSection({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // GET /api/books/[slug]/reviews
  useEffect(() => {
    let ignore = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const res = await fetch(`/api/books/${slug}/reviews`);
        if (!res.ok) {
          const body: ApiError = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `The API answered ${res.status}`);
        }
        const reviews: Review[] = await res.json();
        if (!ignore) setState({ status: "done", reviews });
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
  }, [slug, attempt]);

  // After a write, load the list again
  const refresh = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <section className="reviews">
      <h2>Reviews</h2>

      {state.status === "loading" && <p role="status">Loading reviews...</p>}

      {state.status === "error" && (
        <div role="alert" className="state-error">
          <p>The reviews could not be loaded: {state.message}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      {state.status === "done" &&
        (state.reviews.length === 0 ? (
          <p>No review yet. Be the first to share your opinion!</p>
        ) : (
          <ul>
            {state.reviews.map((review) => (
              <ReviewItem key={review.id} slug={slug} review={review} onDeleted={refresh} />
            ))}
          </ul>
        ))}

      <ReviewForm slug={slug} onPosted={refresh} />
    </section>
  );
}

function ReviewItem({
  slug,
  review,
  onDeleted,
}: {
  slug: string;
  review: Review;
  onDeleted: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helpful, setHelpful] = useState(review.helpful);
  const [helpfulPending, setHelpfulPending] = useState(false);

  // POST /api/books/[slug]/reviews/[reviewId]/helpful: the database adds one,
  // the button shows the count sent back by the server
  async function markHelpful() {
    setHelpfulPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/books/${slug}/reviews/${review.id}/helpful`, {
        method: "POST",
      });
      const body: Review & ApiError = await res.json().catch(() => ({}));
      if (res.ok) setHelpful(body.helpful);
      else setError(body.error ?? `The API answered ${res.status}`);
    } catch {
      setError("Network error");
    } finally {
      setHelpfulPending(false);
    }
  }

  // DELETE /api/books/[slug]/reviews/[reviewId]
  async function remove() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/books/${slug}/reviews/${review.id}`, { method: "DELETE" });
      // 204 has no body: do not call res.json() on it
      if (res.status === 204) {
        onDeleted();
        return;
      }
      const body: ApiError = await res.json().catch(() => ({}));
      setError(body.error ?? `The API answered ${res.status}`);
    } catch {
      setError("Network error");
    } finally {
      setPending(false);
    }
  }

  return (
    <li>
      <p>
        <strong>{review.reviewer}</strong> — {"★".repeat(review.rating)}
        {"☆".repeat(5 - review.rating)}
      </p>
      <p>{review.comment}</p>
      <p className="review-meta">{new Date(review.createdAt).toLocaleDateString("en-GB")}</p>
      <div className="review-actions">
        <button
          type="button"
          onClick={markHelpful}
          disabled={helpfulPending}
          className="button-secondary"
        >
          👍 Helpful ({helpful})
        </button>
        <button type="button" onClick={remove} disabled={pending}>
          {pending ? "Deleting..." : "Delete"}
        </button>
      </div>
      {error && (
        <p role="alert" className="state-error">
          {error}
        </p>
      )}
    </li>
  );
}

function ReviewForm({ slug, onPosted }: { slug: string; onPosted: () => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  // POST /api/books/[slug]/reviews
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch(`/api/books/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewer: data.get("reviewer"),
          rating: Number(data.get("rating")),
          comment: data.get("comment"),
        }),
      });
      if (res.status === 201) {
        form.reset();
        onPosted();
        return;
      }
      const body: ApiError = await res.json().catch(() => ({}));
      setError(body.error ?? `The API answered ${res.status}`);
      setFields(body.fields ?? {});
    } catch {
      setError("Network error");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h3>Post a review</h3>

      <label htmlFor="reviewer">Your name</label>
      <input id="reviewer" name="reviewer" type="text" />
      {fields.reviewer && <p role="alert" className="state-error">{fields.reviewer}</p>}

      <label htmlFor="rating">Rating</label>
      <select id="rating" name="rating" defaultValue="5">
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} / 5
          </option>
        ))}
      </select>
      {fields.rating && <p role="alert" className="state-error">{fields.rating}</p>}

      <label htmlFor="comment">Your review</label>
      <textarea id="comment" name="comment" rows={4} />
      {fields.comment && <p role="alert" className="state-error">{fields.comment}</p>}

      {error && !Object.keys(fields).length && (
        <p role="alert" className="state-error">{error}</p>
      )}

      <button type="submit" disabled={pending}>
        {pending ? "Posting..." : "Post review"}
      </button>
    </form>
  );
}
