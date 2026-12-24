import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally swallow verbose stack leaks in UI; state fallback offers recovery.
  }

  handleReset = (): void => {
    this.setState({ hasError: false });
    window.location.hash = '#/';
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="container state-panel" role="alert">
          <AlertTriangle size={40} aria-hidden="true" />
          <h1>Something went wrong</h1>
          <p>
            Solstice Stays hit an unexpected display issue. Your saved wishlists and trips remain
            safe in local storage.
          </p>
          <button type="button" className="btn btn--primary" onClick={this.handleReset}>
            <RotateCcw size={16} aria-hidden="true" /> Return home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
