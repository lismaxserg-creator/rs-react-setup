import { Link, useLocation, useParams } from 'react-router';
import './CharacterDetails.css';

export function CharacterDetails() {
  const { id } = useParams();
  const location = useLocation();

  return (
    <aside className="details">
      <div className="details-header">
        <h2 className="details-title">Character #{id}</h2>

        <Link
          to={{
            pathname: '..',
            search: location.search,
          }}
          relative="path"
          className="details-close"
        >
          ✕ Close
        </Link>
      </div>

      <div className="details-body">
        <p>
          Placeholder details for character ID: <strong>{id}</strong>
        </p>
      </div>
    </aside>
  );
}
