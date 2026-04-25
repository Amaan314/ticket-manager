import { Booking } from '@/types';

const BOOKINGS_KEY = 'cineverse_bookings';
const AUTH_KEY = 'cineverse_auth';

// Auth helpers
export function getStoredUser(): { username: string } | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(AUTH_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredUser(username: string): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username }));
}

export function clearStoredUser(): void {
  localStorage.removeItem(AUTH_KEY);
}

// Booking helpers
export function getBookings(username: string): Booking[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(BOOKINGS_KEY);
  if (!data) return [];
  try {
    const all: Booking[] = JSON.parse(data);
    return all.filter((b) => b.username === username);
  } catch {
    return [];
  }
}

export function getAllBookings(): Booking[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(BOOKINGS_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveBooking(booking: Booking): void {
  const all = getAllBookings();
  all.push(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
}

// Get booked seats for a specific movie/cinema/showtime combo
export function getBookedSeats(
  movieId: number,
  cinemaId: string,
  showTimeId: string,
  date: string
): string[] {
  const all = getAllBookings();
  const matching = all.filter(
    (b) =>
      b.movieId === movieId &&
      b.cinema.id === cinemaId &&
      b.showTime.id === showTimeId &&
      b.date === date
  );
  return matching.flatMap((b) => b.seats.map((s) => s.label));
}
