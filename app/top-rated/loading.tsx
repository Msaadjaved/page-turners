// Shown at once while the ranking is computed (the page is rendered on each request)
export default function TopRatedLoading() {
  return (
    <div role="status" className="state-message">
      Ranking the books...
    </div>
  );
}
