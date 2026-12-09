"use client"; // Error boundaries must be Client Components

export default function TopRatedError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="state-message state-error">
      <p>The ranking could not be loaded.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
