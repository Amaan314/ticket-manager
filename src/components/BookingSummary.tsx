'use client';

import React from 'react';
import type { Booking } from '@/types';
import { SEAT_PRICES, isWeekend } from '@/data/cinemas';

interface BookingSummaryProps {
  movieTitle: string;
  cinema: string;
  showTime: string;
  date: string;
  seats: { label: string; type: 'regular' | 'premium' | 'vip' }[];
  totalPrice: number;
}

export default function BookingSummary({
  movieTitle,
  cinema,
  showTime,
  date,
  seats,
  totalPrice,
}: BookingSummaryProps) {
  const weekend = isWeekend(date);
  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <h3 className="text-lg font-semibold gradient-text">Booking Summary</h3>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-text-muted">Movie</span>
          <span className="font-medium text-foreground">{movieTitle}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Cinema</span>
          <span className="text-foreground">{cinema}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Date</span>
          <span className="text-foreground">{formatDate(date)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Show Time</span>
          <span className="text-foreground">{showTime}</span>
        </div>

        <hr className="border-border" />

        <div className="space-y-1.5">
          <span className="text-text-muted text-xs uppercase tracking-wider">Seats</span>
          <div className="flex flex-wrap gap-2 mt-1">
            {seats.map((s) => (
              <span
                key={s.label}
                className={`px-2 py-1 rounded-md text-xs font-medium ${
                  s.type === 'vip'
                    ? 'bg-gold/20 text-gold'
                    : s.type === 'premium'
                    ? 'bg-accent/20 text-accent'
                    : 'bg-surface text-text-secondary'
                }`}
              >
                {s.label} ({s.type})
              </span>
            ))}
          </div>
        </div>

        <hr className="border-border" />

        {/* Price Breakdown */}
        <div className="space-y-1.5">
          {(['regular', 'premium', 'vip'] as const).map((type) => {
            const typeSeats = seats.filter((s) => s.type === type);
            if (typeSeats.length === 0) return null;
            return (
              <div key={type} className="flex justify-between text-xs">
                <span className="text-text-muted capitalize">
                  {type} × {typeSeats.length}
                </span>
                <span className="text-text-secondary">
                  ₹{(typeSeats.length * SEAT_PRICES[type]).toFixed(0)}
                </span>
              </div>
            );
          })}
          {weekend && (
            <div className="flex justify-between text-xs">
              <span className="text-gold">Weekend Surcharge (15%)</span>
              <span className="text-gold">Applied</span>
            </div>
          )}
        </div>

        <hr className="border-border" />

        <div className="flex justify-between items-center pt-1">
          <span className="font-semibold text-foreground">Total</span>
          <span className="text-xl font-bold gradient-text">₹{totalPrice.toFixed(0)}</span>
        </div>
      </div>
    </div>
  );
}

// Ticket Card for profile/history
export function TicketCard({ booking }: { booking: Booking }) {
  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="glass rounded-2xl overflow-hidden group hover:border-primary/30 transition-all duration-300">
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {booking.movieTitle}
            </h4>
            <p className="text-xs text-text-muted mt-1">{booking.cinema.name}</p>
          </div>
          <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded-md">
            {booking.id}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-xs text-text-muted">Date</span>
            <p className="text-foreground">{formatDate(booking.date)}</p>
          </div>
          <div>
            <span className="text-xs text-text-muted">Show Time</span>
            <p className="text-foreground">{booking.showTime.time}</p>
          </div>
          <div>
            <span className="text-xs text-text-muted">Seats</span>
            <div className="flex flex-wrap gap-1 mt-0.5">
              {booking.seats.map((s) => (
                <span key={s.label} className="text-xs bg-surface px-1.5 py-0.5 rounded text-text-secondary">
                  {s.label}
                </span>
              ))}
            </div>
          </div>
          <div>
            <span className="text-xs text-text-muted">Total</span>
            <p className="text-lg font-bold gradient-text">₹{booking.totalPrice.toFixed(0)}</p>
          </div>
        </div>

        {/* Perforated line */}
        <div className="border-t border-dashed border-border relative">
          <div className="absolute -left-7 -top-3 w-6 h-6 rounded-full bg-background" />
          <div className="absolute -right-7 -top-3 w-6 h-6 rounded-full bg-background" />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-text-muted">
            Booked: {new Date(booking.bookedAt).toLocaleString()}
          </span>
          <span className="text-xs text-green-400 font-medium flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Confirmed
          </span>
        </div>
      </div>
    </div>
  );
}
