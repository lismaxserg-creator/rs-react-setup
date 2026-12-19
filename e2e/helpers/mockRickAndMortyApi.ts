import type { Page } from '@playwright/test';

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

interface MockCharacter {
  [key: string]: JsonValue;
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  image: string;
}

interface MockApiResponse {
  status?: number;
  json: JsonValue;
}

interface CharactersQuery {
  page: number;
  name: string | null;
}

interface MockRickAndMortyApiOptions {
  getCharacters?: (
    query: CharactersQuery,
  ) => MockApiResponse | undefined | Promise<MockApiResponse | undefined>;

  getCharacter?: (id: number) => MockApiResponse | undefined | Promise<MockApiResponse | undefined>;
}

const API_URL = 'https://rickandmortyapi.com/api/character';
const RESULTS_PER_PAGE = 2;

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"%3E%3Crect width="80" height="80" fill="%23e2e8f0"/%3E%3C/svg%3E';

const MOCK_CHARACTERS: MockCharacter[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 3,
    name: 'Summer Smith',
    status: 'Alive',
    species: 'Human',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 4,
    name: 'Beth Smith',
    status: 'Alive',
    species: 'Human',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 5,
    name: 'Jerry Smith',
    status: 'Alive',
    species: 'Human',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 6,
    name: 'Birdperson',
    status: 'Alive',
    species: 'Bird-Person',
    image: PLACEHOLDER_IMAGE,
  },
];

function createPageUrl(page: number, name: string | null): string {
  const params = new URLSearchParams({ page: String(page) });

  if (name) {
    params.set('name', name);
  }

  return `${API_URL}?${params.toString()}`;
}

function createCharactersResponse({ page, name }: CharactersQuery): MockApiResponse {
  const normalizedName = name?.trim().toLowerCase() ?? '';

  const filteredCharacters = MOCK_CHARACTERS.filter((character) =>
    character.name.toLowerCase().includes(normalizedName),
  );

  const pages = Math.ceil(filteredCharacters.length / RESULTS_PER_PAGE);

  if (!Number.isSafeInteger(page) || page < 1 || page > pages) {
    return {
      status: 404,
      json: { error: 'There is nothing here.' },
    };
  }

  const startIndex = (page - 1) * RESULTS_PER_PAGE;

  return {
    json: {
      info: {
        count: filteredCharacters.length,
        pages,
        next: page < pages ? createPageUrl(page + 1, name) : null,
        prev: page > 1 ? createPageUrl(page - 1, name) : null,
      },
      results: filteredCharacters.slice(startIndex, startIndex + RESULTS_PER_PAGE),
    },
  };
}

function createCharacterResponse(id: number): MockApiResponse {
  const character = MOCK_CHARACTERS.find((item) => item.id === id);

  if (!character) {
    return {
      status: 404,
      json: { error: 'There is nothing here.' },
    };
  }

  return { json: character };
}

export async function mockRickAndMortyApi(
  page: Page,
  options: MockRickAndMortyApiOptions = {},
): Promise<void> {
  await page.route(`${API_URL}**`, async (route) => {
    const url = new URL(route.request().url());
    const characterId = url.pathname.match(/\/character\/(\d+)$/u)?.[1];

    let response: MockApiResponse;

    if (characterId) {
      const id = Number(characterId);
      const override = await options.getCharacter?.(id);

      response = override ?? createCharacterResponse(id);
    } else {
      const query: CharactersQuery = {
        page: Number(url.searchParams.get('page') ?? '1'),
        name: url.searchParams.get('name'),
      };

      const override = await options.getCharacters?.(query);

      response = override ?? createCharactersResponse(query);
    }

    await route.fulfill({
      status: response.status ?? 200,
      json: response.json,
    });
  });
}
