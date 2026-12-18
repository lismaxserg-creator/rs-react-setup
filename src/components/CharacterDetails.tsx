import { Link, useLocation, useParams } from 'react-router';

import './CharacterDetails.css';

export function CharacterDetails() {
  const { id } = useParams();
  const location = useLocation();

  return (
    <aside className="character-details" aria-label="Character details">
      <header className="character-details__header">
        <h2 className="character-details__title">Character #{id}</h2>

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

      <div className="character-details__content">
        <p>
          Placeholder details for character ID: <strong>{id}</strong>
        </p>
      </div>
    </aside>
  );
}
