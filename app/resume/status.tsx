import { Loader2, RefreshCw } from "lucide-react";

export function ReaderLoading() {
  return (
    <div className="reader-message reader-pending" role="status">
      <Loader2 size={22} aria-hidden className="animate-spin" /> Opening résumé…
    </div>
  );
}

export function ReaderError() {
  return (
    <div className="reader-message" role="alert">
      <h2>Preview unavailable</h2>
      <p>You can still download the original document using the button above.</p>
      <button type="button" onClick={() => window.location.reload()}>
        <RefreshCw size={16} /> Try again
      </button>
    </div>
  );
}
