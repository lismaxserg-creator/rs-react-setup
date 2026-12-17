import { redirect } from 'react-router';
import type { LoaderFunctionArgs } from 'react-router';

import { getCharacters } from '../api/charactersApi';

export function charactersLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const pageParam = url.searchParams.get('page');

  const isValidPage = pageParam !== null && /^[1-9]\d*$/u.test(pageParam);

  const page = isValidPage ? Number(pageParam) : NaN;

  if (!Number.isSafeInteger(page)) {
    url.searchParams.set('page', '1');

    throw redirect(`${url.pathname}${url.search}`);
  }

  const search = url.searchParams.get('search') ?? undefined;

  return getCharacters({
    page,
    search,
    signal: request.signal,
  });
}
