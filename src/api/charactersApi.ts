import type {
  CharactersApiResult,
  CharactersResponse,
  GetCharactersParams,
  Character,
  GetCharacterParams,
} from './types';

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

function isCharacter(value: unknown): value is Character {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'status' in value &&
    (value.status === 'Alive' || value.status === 'Dead' || value.status === 'unknown') &&
    'species' in value &&
    typeof value.species === 'string' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

export async function getCharacter({ id, signal }: GetCharacterParams): Promise<Character> {
  const response = await fetch(`${CHARACTERS_API_URL}/${id}`, { signal });

  if (!response.ok) {
    throw createApiError(response);
  }

  const data: unknown = await response.json();

  if (!isCharacter(data)) {
    throw new Error('Invalid character response from API');
  }

  return data;
}
