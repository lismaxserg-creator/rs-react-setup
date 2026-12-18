import { Link, useSearchParams } from 'react-router';

import type { CharactersPageInfo } from '../api/types';

import { createCharactersPageDestination } from '../utils/charactersPageUrl';

import './Pagination.css';

interface PaginationProps {
  info: CharactersPageInfo;
}

export function Pagination({ info }: PaginationProps) {
  const [searchParams] = useSearchParams();

  // The loader guarantees a valid page parameter.
  const currentPage = Number(searchParams.get('page') ?? '1');

  return (
    <nav className="characters-pagination" aria-label="Character pagination">
      {info.prev ? (
        <Link
          to={createCharactersPageDestination(searchParams, currentPage - 1)}
          className="characters-pagination__link"
        >
          Previous
        </Link>
      ) : (
        <span className="characters-pagination__disabled" aria-disabled="true">
          Previous
        </span>
      )}

      <span className="characters-pagination__current">
        Page {currentPage} of {info.pages}
      </span>

      {info.next ? (
        <Link
          to={createCharactersPageDestination(searchParams, currentPage + 1)}
          className="characters-pagination__link"
        >
          Next
        </Link>
      ) : (
        <span className="characters-pagination__disabled" aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}
