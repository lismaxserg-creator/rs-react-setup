import { Link, useLoaderData, useLocation } from 'react-router';

import type { characterDetailsLoader } from '../router/characterDetailsLoader';

import './CharacterDetails.css';

export function CharacterDetails() {
  const character = useLoaderData<typeof characterDetailsLoader>();
  const location = useLocation();

  return (
    <aside className="character-details" aria-label="Character details">
      <header className="character-details__header">
        <h2 className="character-details__title">{character.name}</h2>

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
        <img src={character.image} alt="" className="character-details__image" />

        <dl className="character-details__properties">
          <div>
            <dt>Status</dt>
            <dd>{character.status}</dd>
          </div>

          <div>
            <dt>Species</dt>
            <dd>{character.species}</dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
