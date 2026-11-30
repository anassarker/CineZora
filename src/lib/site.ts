export const SITE_URL: string = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') || 'https://cinezora-movies-watchenjoy.netlify.app';
export const SITE_NAME = 'CineZora';
export const SITE_TAGLINE = 'Your Ultimate Movie & Entertainment Hub';
export const SITE_DESCRIPTION = 'CineZora — movie reviews, trailers, ratings and entertainment news. Discover trending movies, in-depth reviews and the latest from the world of cinema.';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
