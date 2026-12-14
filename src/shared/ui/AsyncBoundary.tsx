import type { ReactNode } from 'react';
import type { RequestState } from '../lib/request';
import { EmptyState, ErrorState, Spinner } from './primitives';

interface Props {
  request: RequestState;
  /** True when there is already something to show (stale-while-revalidate). */
  hasData: boolean;
  onRetry: () => void;
  emptyTitle?: string;
  emptyHint?: string;
  isEmpty?: boolean;
  children: ReactNode;
}

/**
 * Presenter that renders the loading / error / empty / success states of one request,
 * so that feature screens stay declarative. Background refresh failures keep the last data
 * visible and only show a warning banner.
 */
export function AsyncBoundary({ request, hasData, onRetry, emptyTitle, emptyHint, isEmpty, children }: Props) {
  if (!hasData) {
    if (request.status === 'failed') return <ErrorState message={request.error ?? 'Unknown error'} onRetry={onRetry} />;
    if (request.status === 'idle' || request.status === 'loading') return <Spinner />;
  }
  if (isEmpty) return <EmptyState title={emptyTitle ?? 'Nothing here yet'} hint={emptyHint} />;
  return (
    <>
      {request.status === 'failed' && (
        <div className="banner banner--warning" role="alert">
          Showing the last loaded data. Refresh failed: {request.error}{' '}
          <button type="button" className="link-btn" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
      {children}
    </>
  );
}
