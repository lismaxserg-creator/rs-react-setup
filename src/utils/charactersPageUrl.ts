export function createCharactersPageDestination(searchParams: URLSearchParams, page: number) {
  const params = new URLSearchParams(searchParams);

  params.set('page', String(page));

  return {
    pathname: '/characters',
    search: `?${params.toString()}`,
  };
}
