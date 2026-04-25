'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import SeatGrid from '@/components/SeatGrid';
import BookingSummary from '@/components/BookingSummary';
import { Spinner } from '@/components/Loader';
import { getMovieDetails, getImageUrl } from '@/lib/tmdb';
import { cinemas, showTimes, generateSeatGrid, calculatePrice, generateBookingId, ROW_LABELS } from '@/data/cinemas';
import { saveBooking, getBookedSeats } from '@/lib/storage';
import type { MovieDetails, Cinema, ShowTime, SeatType } from '@/types';
import Image from 'next/image';

type BookingStep = 'select-show' | 'select-seats' | 'confirm';

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, username, isLoading: authLoading } = useAuth();

  const movieId = Number(params.id);

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<BookingStep>('select-show');

  // Step 1: Show selection
  const [selectedCinema, setSelectedCinema] = useState<Cinema | null>(null);
  const [selectedShowTime, setSelectedShowTime] = useState<ShowTime | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Step 2: Seat selection
  const [seatGrid, setSeatGrid] = useState<
    { type: SeatType; status: 'available' | 'booked' }[][]
  >([]);
  const [selectedSeats, setSelectedSeats] = useState<Map<string, SeatType>>(new Map());

  // Step 3: Confirmation
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  // Generate available dates (next 7 days)
  const availableDates = useMemo(() => {
    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn || !movieId) return;

    async function fetchMovie() {
      try {
        const data = await getMovieDetails(movieId);
        setMovie(data);
      } catch {
        console.error('Failed to load movie');
      } finally {
        setLoading(false);
      }
    }

    fetchMovie();
  }, [isLoggedIn, movieId]);

  // Initialize seat grid when moving to step 2
  const handleProceedToSeats = useCallback(() => {
    if (!selectedCinema || !selectedShowTime) return;

    const grid = generateSeatGrid();

    // Also mark seats from previous bookings
    const bookedLabels = getBookedSeats(movieId, selectedCinema.id, selectedShowTime.id, selectedDate);
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const label = `${ROW_LABELS[r]}${c + 1}`;
        if (bookedLabels.includes(label)) {
          grid[r][c].status = 'booked';
        }
      }
    }

    setSeatGrid(grid);
    setSelectedSeats(new Map());
    setStep('select-seats');
  }, [selectedCinema, selectedShowTime, selectedDate, movieId]);

  const handleSeatToggle = useCallback((label: string, type: SeatType) => {
    setSelectedSeats((prev) => {
      const next = new Map(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        if (next.size >= 10) return prev; // max 10 seats
        next.set(label, type);
      }
      return next;
    });
  }, []);

  const selectedSeatsList = useMemo(
    () =>
      Array.from(selectedSeats.entries()).map(([label, type]) => ({
        label,
        type,
      })),
    [selectedSeats]
  );

  const totalPrice = useMemo(
    () => calculatePrice(selectedSeatsList, selectedDate),
    [selectedSeatsList, selectedDate]
  );

  const handleConfirmBooking = useCallback(async () => {
    if (!movie || !selectedCinema || !selectedShowTime || !username) return;

    setIsBooking(true);
    await new Promise((r) => setTimeout(r, 1000)); // simulate processing

    const id = generateBookingId();
    saveBooking({
      id,
      movieId: movie.id,
      movieTitle: movie.title,
      posterPath: movie.poster_path,
      cinema: selectedCinema,
      showTime: selectedShowTime,
      date: selectedDate,
      seats: selectedSeatsList,
      totalPrice,
      bookedAt: new Date().toISOString(),
      username,
    });

    setBookingId(id);
    setStep('confirm');
    setIsBooking(false);
  }, [movie, selectedCinema, selectedShowTime, selectedDate, selectedSeatsList, totalPrice, username]);

  const selectedSeatsSet = useMemo(
    () => new Set(selectedSeats.keys()),
    [selectedSeats]
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isLoggedIn) return null;

  const formatDate = (d: string) => {
    const date = new Date(d);
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
    };
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {loading ? (
          <Spinner size="lg" />
        ) : !movie ? (
          <div className="text-center py-16">
            <p className="text-red-400">Movie not found</p>
          </div>
        ) : (
          <>
            {/* Movie Header */}
            <div className="flex items-center gap-4 mb-8 fade-in">
              <div className="relative w-16 h-24 rounded-lg overflow-hidden shrink-0 border border-border/50">
                <Image
                  src={getImageUrl(movie.poster_path, 'w200')}
                  alt={movie.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">{movie.title}</h1>
                <p className="text-text-muted text-sm mt-1">
                  {movie.genres.map((g) => g.name).join(' · ')} · {movie.runtime}min
                </p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
              {[
                { key: 'select-show', label: 'Select Show', num: 1 },
                { key: 'select-seats', label: 'Choose Seats', num: 2 },
                { key: 'confirm', label: 'Confirmation', num: 3 },
              ].map((s, idx) => (
                <React.Fragment key={s.key}>
                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                        step === s.key
                          ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/30'
                          : s.num <= (['select-show', 'select-seats', 'confirm'].indexOf(step) + 1)
                          ? 'bg-primary/20 text-primary'
                          : 'bg-surface text-text-muted'
                      }`}
                    >
                      {s.num <= ['select-show', 'select-seats', 'confirm'].indexOf(step) ? (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        s.num
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        step === s.key ? 'text-foreground' : 'text-text-muted'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div
                      className={`flex-1 h-px min-w-8 ${
                        ['select-show', 'select-seats', 'confirm'].indexOf(step) > idx
                          ? 'bg-primary/40'
                          : 'bg-border'
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Step 1: Select Show */}
            {step === 'select-show' && (
              <div className="space-y-8 fade-in">
                {/* Date Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Select Date</h3>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {availableDates.map((d) => {
                      const formatted = formatDate(d);
                      const isSelected = selectedDate === d;
                      return (
                        <button
                          key={d}
                          onClick={() => setSelectedDate(d)}
                          className={`flex flex-col items-center px-4 py-3 rounded-xl border min-w-[70px] transition-all ${
                            isSelected
                              ? 'bg-primary/20 border-primary text-primary'
                              : 'bg-surface border-border text-text-secondary hover:bg-surface-hover hover:border-primary/30'
                          }`}
                        >
                          <span className="text-xs font-medium">{formatted.day}</span>
                          <span className="text-xl font-bold">{formatted.date}</span>
                          <span className="text-xs">{formatted.month}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cinema Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Select Cinema</h3>
                  <div className="grid gap-3">
                    {cinemas.map((cinema) => {
                      const isSelected = selectedCinema?.id === cinema.id;
                      return (
                        <button
                          key={cinema.id}
                          onClick={() => setSelectedCinema(cinema)}
                          className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-primary/10 border-primary'
                              : 'bg-surface border-border hover:bg-surface-hover hover:border-primary/30'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? 'bg-primary text-white'
                                : 'bg-surface-hover text-text-muted'
                            }`}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          <div>
                            <p className={`font-medium ${isSelected ? 'text-foreground' : 'text-text-secondary'}`}>
                              {cinema.name}
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">{cinema.location}</p>
                          </div>
                          {isSelected && (
                            <svg className="w-5 h-5 text-primary ml-auto" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Show Time Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Select Show Time</h3>
                  <div className="flex flex-wrap gap-3">
                    {showTimes.map((st) => {
                      const isSelected = selectedShowTime?.id === st.id;
                      return (
                        <button
                          key={st.id}
                          onClick={() => setSelectedShowTime(st)}
                          className={`px-5 py-3 rounded-xl border transition-all ${
                            isSelected
                              ? 'bg-primary/20 border-primary text-primary'
                              : 'bg-surface border-border text-text-secondary hover:bg-surface-hover hover:border-primary/30'
                          }`}
                        >
                          <p className="font-semibold text-sm">{st.time}</p>
                          <p className="text-xs opacity-70 mt-0.5">{st.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Proceed Button */}
                <button
                  onClick={handleProceedToSeats}
                  disabled={!selectedCinema || !selectedShowTime}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                  Continue to Seat Selection →
                </button>
              </div>
            )}

            {/* Step 2: Seat Selection */}
            {step === 'select-seats' && (
              <div className="space-y-8 fade-in">
                <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                  {/* Seat Grid */}
                  <div className="lg:col-span-2">
                    <div className="glass rounded-2xl p-6">
                      <SeatGrid
                        grid={seatGrid}
                        selectedSeats={selectedSeatsSet}
                        onSeatToggle={handleSeatToggle}
                      />
                    </div>

                    {/* Back Button */}
                    <button
                      onClick={() => setStep('select-show')}
                      className="mt-4 px-4 py-2 rounded-lg text-sm text-text-muted hover:text-foreground transition-colors"
                    >
                      ← Back to show selection
                    </button>
                  </div>

                  {/* Summary */}
                  <div className="mt-6 lg:mt-0">
                    {selectedSeatsList.length > 0 ? (
                      <>
                        <BookingSummary
                          movieTitle={movie.title}
                          cinema={selectedCinema!.name}
                          showTime={selectedShowTime!.time}
                          date={selectedDate}
                          seats={selectedSeatsList}
                          totalPrice={totalPrice}
                        />
                        <button
                          onClick={handleConfirmBooking}
                          disabled={isBooking}
                          className="w-full mt-4 px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-50 shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                        >
                          {isBooking ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Processing...
                            </>
                          ) : (
                            `Confirm Booking — ₹${totalPrice.toFixed(0)}`
                          )}
                        </button>
                      </>
                    ) : (
                      <div className="glass rounded-2xl p-6 text-center">
                        <svg
                          className="w-12 h-12 text-text-muted mx-auto mb-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
                          />
                        </svg>
                        <p className="text-text-muted text-sm">Select seats to see your booking summary</p>
                        <p className="text-text-muted text-xs mt-1">Max 10 seats per booking</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 'confirm' && bookingId && (
              <div className="max-w-lg mx-auto text-center space-y-6 fade-in">
                {/* Success Animation */}
                <div className="relative">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-foreground">Booking Confirmed!</h2>
                  <p className="text-text-muted mt-2">Your tickets have been booked successfully</p>
                </div>

                {/* Booking ID */}
                <div className="glass rounded-2xl p-6 space-y-4">
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wider">Booking ID</span>
                    <p className="text-2xl font-mono font-bold gradient-text mt-1">{bookingId}</p>
                  </div>

                  <hr className="border-border" />

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-left">
                      <span className="text-text-muted text-xs">Movie</span>
                      <p className="text-foreground font-medium">{movie.title}</p>
                    </div>
                    <div className="text-left">
                      <span className="text-text-muted text-xs">Cinema</span>
                      <p className="text-foreground">{selectedCinema!.name}</p>
                    </div>
                    <div className="text-left">
                      <span className="text-text-muted text-xs">Date & Time</span>
                      <p className="text-foreground">
                        {new Date(selectedDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        · {selectedShowTime!.time}
                      </p>
                    </div>
                    <div className="text-left">
                      <span className="text-text-muted text-xs">Seats</span>
                      <p className="text-foreground">{selectedSeatsList.map((s) => s.label).join(', ')}</p>
                    </div>
                  </div>

                  <hr className="border-border" />

                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-foreground">Total Paid</span>
                    <span className="text-2xl font-bold gradient-text">₹{totalPrice.toFixed(0)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => router.push('/profile')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                  >
                    View My Bookings
                  </button>
                  <button
                    onClick={() => router.push('/')}
                    className="px-6 py-3 rounded-xl glass text-foreground font-semibold text-sm hover:bg-surface-hover transition-all"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
