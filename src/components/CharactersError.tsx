import { isRouteErrorResponse, Link, useRevalidator, useRouteError } from 'react-router';

import { CharactersApiError } from '../api/charactersApi';

import './CharactersError.css';

export function CharactersError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const isRetrying = revalidator.state !== 'idle';
  const status = isRouteErrorResponse(error)
    ? error.status
    : error instanceof CharactersApiError
      ? error.status
      : null;
  const message =
    status === null
      ? 'Check your internet connection and try again.'
      : `The request failed with status ${status}. Please try again.`;
  return (
    <section className="characters-error" aria-labelledby="characters-error-title">
      <h1 id="characters-error-title" className="characters-error__title">
        Unable to load characters
      </h1>
      <p className="characters-error__message">{message}</p>
      <div className="characters-error__actions">
        <button
          type="button"
          className="characters-error__retry"
          disabled={isRetrying}
          onClick={() => {
            void revalidator.revalidate();
          }}
        >
          {isRetrying ? 'Retrying...' : 'Retry'}
        </button>
        <Link to="/about" className="characters-error__link">
          Go to About
        </Link>
      </div>
    </section>
  );
}
