import { NavLink } from 'react-router';
import './Navigation.css';

export const Navigation = () => {
  return (
    <nav className="navigation">
      <div className="navigation__content">
        <NavLink
          to="/characters?page=1"
          className={({ isActive }) =>
            isActive ? 'navigation__link navigation__link--active' : 'navigation__link'
          }
        >
          Characters
        </NavLink>

        <NavLink
          to="/about"
          className={({ isActive }) =>
            isActive ? 'navigation__link navigation__link--active' : 'navigation__link'
          }
        >
          About
        </NavLink>
      </div>
    </nav>
  );
};
