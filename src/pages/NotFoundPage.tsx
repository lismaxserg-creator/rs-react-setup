import { Link } from 'react-router';

export const NotFoundPage = () => {
  return (
    <section>
      <h1>Page Not Found</h1>

      <p>The page you are looking for does not exist or has been removed.</p>

      <Link to="/characters?page=1">Go to Characters</Link>
    </section>
  );
};
