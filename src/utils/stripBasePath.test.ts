import { describe, expect, it } from 'vitest';

import { stripBasePath } from './stripBasePath';

describe('stripBasePath', () => {
  const baseUrl = '/rs-react-setup/routing/';

  it('removes the deployment prefix', () => {
    expect(stripBasePath('/rs-react-setup/routing/characters/3', baseUrl)).toBe('/characters/3');
  });

  it('returns the root path when pathname equals the base path', () => {
    expect(stripBasePath('/rs-react-setup/routing/', baseUrl)).toBe('/');
  });

  it('keeps the pathname when the app is deployed at the domain root', () => {
    expect(stripBasePath('/characters/3', '/')).toBe('/characters/3');
  });

  it('does not remove a partial base path match', () => {
    const pathname = '/rs-react-setup/routing-other/characters';

    expect(stripBasePath(pathname, baseUrl)).toBe(pathname);
  });
});
