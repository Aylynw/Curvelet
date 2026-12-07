import { Component, lazy, type ComponentType, type ReactNode } from 'react';

/**
 * lazy() that asks once more after a short wait: a phone on a weak connection
 * often gets the second request through.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyRetry<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy<T>(() => load().catch(() => new Promise<{ default: T }>((done, fail) => setTimeout(() => load().then(done, fail), 1500))));
}

/**
 * A part of the app loaded on demand that couldn't be fetched (offline, a
 * dropped connection): a message and a way to try again, not a blank page.
 */
export class ChunkBoundary extends Component<{ message: string; retry: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="chunk-failed" role="alert">
        <p>{this.props.message}</p>
        <button type="button" className="btn btn--small" onClick={() => location.reload()}>
          {this.props.retry}
        </button>
      </div>
    );
  }
}
