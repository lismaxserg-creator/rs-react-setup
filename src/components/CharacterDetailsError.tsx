import {
  isRouteErrorResponse,
  Link,
  useLocation,
  useRevalidator,
  useRouteError,
} from 'react-router';

import './CharacterDetails.css';

export function CharacterDetailsError() {
  const error = useRouteError();
  const location = useLocation();
  const revalidator = useRevalidator();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const isRetrying = revalidator.state !== 'idle';

  return (
    <aside className="character-details" aria-label="Character details">
      <header className="character-details__header">
        <h2 className="character-details__title">
          {isNotFound ? 'Character not found' : 'Unable to load character'}
        </h2>
        <Link
          to={{
            pathname: '..',
            search: location.search,
          }}
          relative="path"
          className="character-details__close"
        >
          Close
        </Link>
      </header>
      {isNotFound ? (
        <p className="character-details__message">
          This character does not exist or is no longer available.
        </p>
      ) : (
        <div className="character-details__error">
          <p className="character-details__message">
            Something went wrong while loading this character. Please try again.
          </p>
          <button
            type="button"
            className="character-details__retry"
            disabled={isRetrying}
            onClick={() => {
              void revalidator.revalidate();
            }}
          >
            {isRetrying ? 'Retrying...' : 'Retry'}
          </button>
        </div>
      )}
    </aside>
  );
}
