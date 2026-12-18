import { Link, useSearchParams } from 'react-router';

import type { CharactersPageInfo } from '../api/types';

import { createCharactersPageDestination } from '../utils/charactersPageUrl';

import './Pagination.css';

interface PaginationProps {
  info: CharactersPageInfo;
}

export function Pagination({ info }: PaginationProps) {
  const [searchParams] = useSearchParams();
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
        <button type="button" disabled className="characters-pagination__disabled">
          Previous
        </button>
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
        <button type="button" disabled className="characters-pagination__disabled">
          Next
        </button>
      )}
    </nav>
  );
}
