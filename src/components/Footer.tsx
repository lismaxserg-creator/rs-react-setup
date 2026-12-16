import './Footer.css';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer__content">
        <p>Rick & Morty Catalog</p>

        <p>
          Data provided by{' '}
          <a href="https://rickandmortyapi.com/" target="_blank" rel="noopener noreferrer">
            Rick and Morty API
          </a>
        </p>

        <p className="footer__copyright">Built with React, TypeScript & React Router</p>
      </div>
    </footer>
  );
};
