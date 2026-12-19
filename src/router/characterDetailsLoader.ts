import { data } from 'react-router';
import type { LoaderFunctionArgs } from 'react-router';

import { CharactersApiError, getCharacter } from '../api/charactersApi';

import { parsePositiveSafeInteger } from '../utils/parsePositiveSafeInteger';

type CharacterDetailsLoaderArgs = Pick<LoaderFunctionArgs, 'params' | 'request'>;

export async function characterDetailsLoader({ params, request }: CharacterDetailsLoaderArgs) {
  const id = parsePositiveSafeInteger(params.id);

  if (id === null) {
    throw data('Character not found', { status: 404 });
  }

  try {
    return await getCharacter({
      id,
      signal: request.signal,
    });
  } catch (error) {
    if (error instanceof CharactersApiError && error.status === 404) {
      throw data('Character not found', { status: 404 });
    }

    throw error;
  }
}
