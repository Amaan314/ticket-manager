// Movie & TV Types
export interface Movie {
  id: number;
  title: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  first_air_date?: string | null;
  popularity: number;
  genre_ids?: number[];
  media_type?: string;
}

export interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  genres: Genre[];
  runtime: number;
  release_date: string;
  vote_average: number;
  poster_path: string | null;
  backdrop_path: string | null;
  status: string;
  tagline: string;
}

export interface TVShow {
  id: number;
  name: string;
  title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  first_air_date: string;
  popularity: number;
  genre_ids?: number[];
  media_type?: string;
}

export interface TVShowDetails {
  id: number;
  name: string;
  overview: string;
  genres: Genre[];
  number_of_seasons: number;
  number_of_episodes: number;
  vote_average: number;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  status: string;
  tagline?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  profile_path: string | null;
}

export interface MovieCredits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

export interface VideoResult {
  key: string;
  name: string;
  site: string;
  type: string;
}

// API Response Types
export interface TMDbResponse<T> {
  page: number;
  results: T[];
  total_results?: number;
  total_pages?: number;
}

export interface GenreResponse {
  genres: Genre[];
}

export interface VideoResponse {
  id: number;
  results: VideoResult[];
}

// User & Auth Types
export interface User {
  username: string;
  password: string;
}

export interface AuthUser {
  username: string;
  isLoggedIn: boolean;
}

// Booking Types
export type SeatType = 'regular' | 'premium' | 'vip';
export type SeatStatus = 'available' | 'selected' | 'booked';

export interface Seat {
  row: number;
  col: number;
  type: SeatType;
  status: SeatStatus;
  label: string;
}

export interface Cinema {
  id: string;
  name: string;
  location: string;
}

export interface ShowTime {
  id: string;
  time: string;
  label: string;
}

export interface Booking {
  id: string;
  movieId: number;
  movieTitle: string;
  posterPath: string | null;
  cinema: Cinema;
  showTime: ShowTime;
  date: string;
  seats: { label: string; type: SeatType }[];
  totalPrice: number;
  bookedAt: string;
  username: string;
}

// Search
export interface SearchResult {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  media_type: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  overview: string;
}
