'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import { SkeletonDetail, Spinner } from '@/components/Loader';
import { getMovieDetails, getMovieCredits, getMovieVideos, getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import type { MovieDetails, MovieCredits, VideoResult } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export default function MovieDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [credits, setCredits] = useState<MovieCredits | null>(null);
  const [trailer, setTrailer] = useState<VideoResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);

  const movieId = Number(params.id);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn || !movieId) return;

    async function fetchData() {
      try {
        const [movieData, creditsData, videosData] = await Promise.all([
          getMovieDetails(movieId),
          getMovieCredits(movieId),
          getMovieVideos(movieId),
        ]);
        setMovie(movieData);
        setCredits(creditsData);

        const trailerVideo = videosData.results.find(
          (v) => v.type === 'Trailer' && v.site === 'YouTube'
        );
        setTrailer(trailerVideo || null);
      } catch (err) {
        console.error('Failed to fetch movie:', err);
        setError('Failed to load movie details.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [isLoggedIn, movieId]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isLoggedIn) return null;

  const director = credits?.crew.find((c) => c.job === 'Director');
  const topCast = credits?.cast.slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      <Navbar />

      {loading ? (
        <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SkeletonDetail />
        </div>
      ) : error || !movie ? (
        <div className="pt-20 text-center py-16">
          <p className="text-red-400 mb-4">{error || 'Movie not found'}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 rounded-xl bg-surface text-foreground text-sm hover:bg-surface-hover transition-colors"
          >
            Go Back
          </button>
        </div>
      ) : (
        <>
          {/* Backdrop */}
          <section className="relative h-[50vh] min-h-[350px]">
            <div className="absolute inset-0">
              {movie.backdrop_path ? (
                <Image
                  src={getBackdropUrl(movie.backdrop_path)}
                  alt={movie.title}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-surface" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
            </div>
          </section>

          {/* Content */}
          <section className="relative -mt-48 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Poster */}
              <div className="shrink-0 mx-auto md:mx-0">
                <div className="relative w-56 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-border/50">
                  <Image
                    src={getImageUrl(movie.poster_path)}
                    alt={movie.title}
                    fill
                    sizes="224px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="flex-1 space-y-5 fade-in">
                {/* Title & Tagline */}
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-white">{movie.title}</h1>
                  {movie.tagline && (
                    <p className="text-text-muted italic mt-2">&ldquo;{movie.tagline}&rdquo;</p>
                  )}
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-3">
                  {movie.vote_average > 0 && (
                    <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold/10 text-gold text-sm font-semibold">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {movie.vote_average.toFixed(1)}
                    </span>
                  )}
                  {movie.runtime > 0 && (
                    <span className="px-3 py-1.5 rounded-lg bg-surface text-text-secondary text-sm">
                      {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                    </span>
                  )}
                  {movie.release_date && (
                    <span className="px-3 py-1.5 rounded-lg bg-surface text-text-secondary text-sm">
                      {new Date(movie.release_date).getFullYear()}
                    </span>
                  )}
                  {movie.status && (
                    <span className="px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 text-sm">
                      {movie.status}
                    </span>
                  )}
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm border border-primary/20"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>

                {/* Overview */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Overview</h3>
                  <p className="text-text-secondary leading-relaxed">{movie.overview}</p>
                </div>

                {/* Director */}
                {director && (
                  <div>
                    <span className="text-text-muted text-sm">Director</span>
                    <p className="text-foreground font-medium">{director.name}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={`/movie/${movie.id}/book`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary-hover text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/30"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    Book Tickets
                  </Link>
                  {trailer && (
                    <button
                      onClick={() => setShowTrailer(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass text-foreground font-semibold text-sm hover:bg-surface-hover transition-all"
                    >
                      <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                      Watch Trailer
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cast Section */}
            {topCast.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xl font-bold text-foreground mb-6">Top Cast</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 stagger-children">
                  {topCast.map((member) => (
                    <div
                      key={member.id}
                      className="glass rounded-xl p-3 text-center group hover:border-primary/30 transition-all"
                    >
                      <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden mb-3 border-2 border-border group-hover:border-primary/40 transition-colors">
                        <Image
                          src={getImageUrl(member.profile_path, 'w200')}
                          alt={member.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <p className="text-sm font-medium text-foreground truncate">{member.name}</p>
                      <p className="text-xs text-text-muted truncate mt-0.5">{member.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Trailer Modal */}
          {showTrailer && trailer && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
              onClick={() => setShowTrailer(false)}
            >
              <div
                className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden fade-in"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setShowTrailer(false)}
                  className="absolute -top-10 right-0 text-white hover:text-primary transition-colors z-10"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                  title={trailer.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
