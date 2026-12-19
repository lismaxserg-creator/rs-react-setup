import { redirect } from 'react-router';
import type { LoaderFunctionArgs } from 'react-router';

import { getCharacters } from '../api/charactersApi';
import { parsePositiveSafeInteger } from '../utils/parsePositiveSafeInteger';
import { stripBasePath } from '../utils/stripBasePath';

export function charactersLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);

  const page = parsePositiveSafeInteger(url.searchParams.get('page'));

  if (page === null) {
    url.searchParams.set('page', '1');

    const pathname = stripBasePath(url.pathname);

    throw redirect(`${pathname}${url.search}`);
  }

  const search = url.searchParams.get('search') ?? undefined;

  return getCharacters({
    page,
    search,
    signal: request.signal,
  });
}
