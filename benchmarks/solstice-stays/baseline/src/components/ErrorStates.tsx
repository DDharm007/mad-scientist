import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, Compass, RefreshCw, SearchX } from 'lucide-react';

export function EmptyResultsState({ onClear }: { onClear: () => void }) {
  return (
    <div className="empty-state-card" role="status">
      <SearchX size={36} aria-hidden="true" />
      <h3>No stays match your current filters</h3>
      <p>
        Try broadening your destination search, adjusting the price range, or clearing one or
        more amenities.
      </p>
      <button type="button" className="btn btn-primary" onClick={onClear}>
        Clear all filters
      </button>
    </div>
  );
}

export function RecoverableErrorState({
  message = 'We ran into a temporary issue loading stays. No saved trips or wishlists were affected.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="error-state-card" role="alert">
      <AlertCircle size={36} aria-hidden="true" />
      <h3>Something went wrong</h3>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={15} aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  );
}

export function PropertyNotFoundState({
  invalidId,
  onReturnHome,
}: {
  invalidId: string;
  onReturnHome: () => void;
}) {
  return (
    <section className="subpage-section">
      <div className="container">
        <div className="empty-state-card" role="alert">
          <Compass size={38} aria-hidden="true" />
          <h1>Property not found</h1>
          <p>
            We couldn’t locate a stay matching <code>{invalidId}</code>. It may have been
            removed or the link may be misspelled.
          </p>
          <button type="button" className="btn btn-primary" onClick={onReturnHome}>
            Return to all stays
          </button>
        </div>
      </div>
    </section>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Keep UI clean; error state offers safe recovery
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="container subpage-section">
          <RecoverableErrorState
            message="An unexpected display error occurred. Click retry to recover."
            onRetry={() => {
              this.setState({ hasError: false });
              window.location.hash = '#/';
            }}
          />
        </main>
      );
    }
    return this.props.children;
  }
}
