'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import { TicketCard } from '@/components/BookingSummary';
import { Spinner } from '@/components/Loader';
import { getBookings } from '@/lib/storage';
import type { Booking } from '@/types';

export default function ProfilePage() {
  const { isLoggedIn, username, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn || !username) return;
    const userBookings = getBookings(username);
    setBookings(userBookings.reverse()); // newest first
    setLoaded(true);
  }, [isLoggedIn, username]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isLoggedIn) return null;

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Profile Header */}
        <div className="flex items-center gap-5 mb-10 fade-in">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold uppercase shadow-lg shadow-primary/20">
            {username?.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{username}</h1>
            <p className="text-text-muted text-sm mt-1">
              {bookings.length} booking{bookings.length !== 1 ? 's' : ''} made
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
          <div className="glass rounded-xl p-5 text-center">
            <p className="text-3xl font-bold gradient-text">{bookings.length}</p>
            <p className="text-xs text-text-muted mt-1">Total Bookings</p>
          </div>
          <div className="glass rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-gold">
              {bookings.reduce((sum, b) => sum + b.seats.length, 0)}
            </p>
            <p className="text-xs text-text-muted mt-1">Tickets Booked</p>
          </div>
          <div className="glass rounded-xl p-5 text-center col-span-2 sm:col-span-1">
            <p className="text-3xl font-bold gradient-text">
              ₹{bookings.reduce((sum, b) => sum + b.totalPrice, 0).toFixed(0)}
            </p>
            <p className="text-xs text-text-muted mt-1">Total Spent</p>
          </div>
        </div>

        {/* Booking History */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-6">Booking History</h2>

          {!loaded ? (
            <Spinner />
          ) : bookings.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center fade-in">
              <svg
                className="w-16 h-16 text-text-muted mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-foreground mb-2">No bookings yet</h3>
              <p className="text-text-muted text-sm mb-6">
                Your booking history will appear here once you book your first ticket.
              </p>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20"
              >
                Browse Movies
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 stagger-children">
              {bookings.map((booking) => (
                <TicketCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
