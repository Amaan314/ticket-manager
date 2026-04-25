import { Cinema, ShowTime } from '@/types';

export const cinemas: Cinema[] = [
  {
    id: 'cinema-1',
    name: 'CineMax Multiplex',
    location: 'Downtown, Main Street',
  },
  {
    id: 'cinema-2',
    name: 'StarLight IMAX',
    location: 'Westside Mall, 3rd Floor',
  },
  {
    id: 'cinema-3',
    name: 'Royal Cinema Hall',
    location: 'Central Plaza, Block B',
  },
];

export const showTimes: ShowTime[] = [
  { id: 'show-1', time: '10:00 AM', label: 'Morning Show' },
  { id: 'show-2', time: '01:30 PM', label: 'Matinee' },
  { id: 'show-3', time: '04:45 PM', label: 'Evening Show' },
  { id: 'show-4', time: '07:30 PM', label: 'Prime Time' },
  { id: 'show-5', time: '10:15 PM', label: 'Night Show' },
];

export const SEAT_PRICES = {
  regular: 150,
  premium: 180, // +20%
  vip: 225,     // +50%
};

export const WEEKEND_SURCHARGE = 1.15; // 15% weekend surcharge

export function isWeekend(date: string): boolean {
  const d = new Date(date);
  const day = d.getDay();
  return day === 0 || day === 6;
}

export function calculatePrice(
  seats: { type: 'regular' | 'premium' | 'vip' }[],
  date: string
): number {
  const multiplier = isWeekend(date) ? WEEKEND_SURCHARGE : 1;
  return seats.reduce((total, seat) => {
    return total + SEAT_PRICES[seat.type] * multiplier;
  }, 0);
}

export function generateBookingId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [4, 4, 4];
  return segments
    .map((len) =>
      Array.from({ length: len }, () =>
        chars.charAt(Math.floor(Math.random() * chars.length))
      ).join('')
    )
    .join('-');
}

// Generate initial seat grid
export function generateSeatGrid(): { type: 'regular' | 'premium' | 'vip'; status: 'available' | 'booked' }[][] {
  const rows = 8;
  const cols = 10;
  const grid: { type: 'regular' | 'premium' | 'vip'; status: 'available' | 'booked' }[][] = [];

  for (let r = 0; r < rows; r++) {
    const row: { type: 'regular' | 'premium' | 'vip'; status: 'available' | 'booked' }[] = [];
    for (let c = 0; c < cols; c++) {
      let type: 'regular' | 'premium' | 'vip' = 'regular';
      if (r < 2) type = 'vip';
      else if (r < 4) type = 'premium';

      // Randomly book some seats to simulate real data
      const isBooked = Math.random() < 0.15;

      row.push({
        type,
        status: isBooked ? 'booked' : 'available',
      });
    }
    grid.push(row);
  }

  return grid;
}

export const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
