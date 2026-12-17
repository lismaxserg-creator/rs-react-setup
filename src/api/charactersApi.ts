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

export async function getCharacters({
  page,
  search,
  signal,
}: GetCharactersParams): Promise<CharactersApiResult> {
  const url = new URL(CHARACTERS_API_URL);

  url.searchParams.set('page', String(page));

  const normalizedSearch = search?.trim();

  if (normalizedSearch) {
    url.searchParams.set('name', normalizedSearch);
  }

  const response = await fetch(url, { signal });

  if (response.status === 404) {
    return {
      kind: 'not-found',
    };
  }

  if (!response.ok) {
    throw new CharactersApiError(
      response.status,
      `Failed to fetch characters: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as CharactersResponse;

  return {
    kind: 'success',
    data,
  };
}
