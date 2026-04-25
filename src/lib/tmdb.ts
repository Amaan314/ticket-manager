const BASE_URL = 'https://api.themoviedb.org/3';
const ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyYTJlZGI3YWEzZjE3NTdkZTFkYjQ1NjdmOGU4YWQyMiIsIm5iZiI6MTc3NzA3MjQ4OS4yOTUsInN1YiI6IjY5ZWJmOTY5NGU3NzgwYTI2YWQ0ODQ0NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.5I6imde9OVuQ-xSQvzo33tMJy9AWCbhkFrFWvzbeEts';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
export const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

const headers = {
  Authorization: `Bearer ${ACCESS_TOKEN}`,
  'Content-Type': 'application/json',
};

async function fetchTMDb<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }

  const response = await fetch(url.toString(), { headers });

  if (!response.ok) {
    throw new Error(`TMDb API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Trending
export async function getTrendingMovies(timeWindow: 'day' | 'week' = 'week') {
  return fetchTMDb<{ page: number; results: import('@/types').Movie[] }>(
    `/trending/movie/${timeWindow}`
  );
}

export async function getTrendingTV(timeWindow: 'day' | 'week' = 'week') {
  return fetchTMDb<{ page: number; results: import('@/types').TVShow[] }>(
    `/trending/tv/${timeWindow}`
  );
}

// Search
export async function searchMovies(query: string, page: number = 1) {
  return fetchTMDb<import('@/types').TMDbResponse<import('@/types').SearchResult>>(
    '/search/multi',
    { query, page: String(page) }
  );
}

// Movie Details
export async function getMovieDetails(movieId: number) {
  return fetchTMDb<import('@/types').MovieDetails>(`/movie/${movieId}`);
}

// TV Details
export async function getTVDetails(tvId: number) {
  return fetchTMDb<import('@/types').TVShowDetails>(`/tv/${tvId}`);
}

// Discover
export async function discoverMovies(params: Record<string, string>) {
  return fetchTMDb<import('@/types').TMDbResponse<import('@/types').Movie>>(
    '/discover/movie',
    params
  );
}

// Genres
export async function getGenres() {
  return fetchTMDb<import('@/types').GenreResponse>('/genre/movie/list');
}

// Credits
export async function getMovieCredits(movieId: number) {
  return fetchTMDb<import('@/types').MovieCredits>(`/movie/${movieId}/credits`);
}

// Videos
export async function getMovieVideos(movieId: number) {
  return fetchTMDb<import('@/types').VideoResponse>(`/movie/${movieId}/videos`);
}

// Image helpers
export function getImageUrl(path: string | null, size: 'w200' | 'w300' | 'w500' | 'original' = 'w500'): string {
  if (!path) return '/no-poster.svg';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getBackdropUrl(path: string | null): string {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/original${path}`;
}
