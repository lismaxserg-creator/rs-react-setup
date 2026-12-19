export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  image: string;
}

export interface CharactersPageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: CharactersPageInfo;
  results: Character[];
}

export interface GetCharactersParams {
  page: number;
  search?: string;
  signal: AbortSignal;
}

export type CharactersNotFoundReason = 'no-results' | 'page-out-of-range';

export type CharactersApiResult =
  | {
      kind: 'success';
      data: CharactersResponse;
    }
  | {
      kind: 'not-found';
      reason: CharactersNotFoundReason;
    };

export interface GetCharacterParams {
  id: number;
  signal: AbortSignal;
}
