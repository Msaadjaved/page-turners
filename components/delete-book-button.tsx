"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// DELETE /api/books/[slug]. Two clicks: the first one asks for a confirmation,
// because the reviews of the book are deleted with it.
export default function DeleteBookButton({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/books/${slug}`, { method: "DELETE" });
      // 204 has no body: do not call res.json() on it
      if (res.status === 204) {
        router.push("/books");
        router.refresh();
        return;
      }
      const body: { error?: string } = await res.json().catch(() => ({}));
      setError(body.error ?? `The API answered ${res.status}`);
    } catch {
      setError("Network error");
    }
    setPending(false);
    setConfirming(false);
  }

  return (
    <div className="danger-zone">
      <h2>Delete this book</h2>
      <p>Its reviews are deleted too. This cannot be undone.</p>
      {confirming ? (
        <div className="review-actions">
          <button type="button" onClick={remove} disabled={pending} className="button-danger">
            {pending ? "Deleting..." : `Yes, delete ${title}`}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="button-secondary"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="button-danger">
          Delete the book
        </button>
      )}
      {error && (
        <p role="alert" className="state-error">
          {error}
        </p>
      )}
    </div>
  );
}
