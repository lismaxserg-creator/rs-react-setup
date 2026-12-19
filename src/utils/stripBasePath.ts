/**
 * Removes the Vite base path from a pathname so it can be compared with
 * React Router's internal location paths or passed to a router redirect.
 */
export function stripBasePath(pathname: string, baseUrl = import.meta.env.BASE_URL): string {
  const basePath = baseUrl.replace(/\/+$/u, '');

  if (!basePath) {
    return pathname;
  }

  if (pathname === basePath) {
    return '/';
  }

  if (pathname.startsWith(`${basePath}/`)) {
    return pathname.slice(basePath.length);
  }

  return pathname;
}
