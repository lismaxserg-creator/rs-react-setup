import type { CharactersApiResult, CharactersResponse, GetCharactersParams } from './types';

const CHARACTERS_API_URL = 'https://rickandmortyapi.com/api/character';

export class CharactersApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'CharactersApiError';
    this.status = status;
  }
}

function createApiError(response: Response): CharactersApiError {
  return new CharactersApiError(
    response.status,
    `Failed to fetch characters: ${response.status} ${response.statusText}`,
  );
}

function createCharactersUrl(page: number, search?: string): URL {
  const url = new URL(CHARACTERS_API_URL);

  url.searchParams.set('page', String(page));

  if (search) {
    url.searchParams.set('name', search);
  }

  return url;
}

export async function getCharacters({
  page,
  search,
  signal,
}: GetCharactersParams): Promise<CharactersApiResult> {
  const normalizedSearch = search?.trim();
  const response = await fetch(createCharactersUrl(page, normalizedSearch), { signal });

  if (response.status === 404) {
    if (page === 1) {
      return {
        kind: 'not-found',
        reason: 'no-results',
      };
    }
    const firstPageResponse = await fetch(createCharactersUrl(1, normalizedSearch), { signal });

    if (firstPageResponse.status === 404) {
      return {
        kind: 'not-found',
        reason: 'no-results',
      };
    }

    if (!firstPageResponse.ok) {
      throw createApiError(firstPageResponse);
    }

    return {
      kind: 'not-found',
      reason: 'page-out-of-range',
    };
  }

  if (!response.ok) {
    throw createApiError(response);
  }
  const data = (await response.json()) as CharactersResponse;

  return {
    kind: 'success',
    data,
  };
}
