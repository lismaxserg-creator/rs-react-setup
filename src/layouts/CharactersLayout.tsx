import { Link, Outlet, useLocation } from 'react-router';
import './CharactersLayout.css';

const characterIds = ['1', '2', '3'];

export function CharactersLayout() {
  const location = useLocation();

  return (
    <section className="characters-layout">
      <h1 className="characters-layout__title">Characters</h1>

      <ul className="characters-layout__list">
        {characterIds.map((id) => (
          <li key={id}>
            <Link
              to={{
                pathname: id,
                search: location.search,
              }}
              className="characters-layout__link"
            >
              Character {id}
            </Link>
          </li>
        ))}
      </ul>

      <Outlet />
    </section>
  );
}
