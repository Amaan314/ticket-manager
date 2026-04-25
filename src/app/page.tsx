'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { SkeletonGrid, Spinner } from '@/components/Loader';
import { getTrendingMovies, getTrendingTV, getBackdropUrl, getImageUrl } from '@/lib/tmdb';
import type { Movie, TVShow } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [trendingTV, setTrendingTV] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn) return;

    async function fetchData() {
      try {
        const [moviesData, tvData] = await Promise.all([
          getTrendingMovies('week'),
          getTrendingTV('week'),
        ]);
        setTrendingMovies(moviesData.results);
        setTrendingTV(tvData.results);

        // Pick a random movie with backdrop for hero
        const withBackdrop = moviesData.results.filter((m) => m.backdrop_path);
        if (withBackdrop.length > 0) {
          setHeroMovie(withBackdrop[Math.floor(Math.random() * Math.min(5, withBackdrop.length))]);
        }
      } catch (err) {
        console.error('Failed to fetch trending data:', err);
        setError('Failed to load content. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [isLoggedIn]);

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

      {/* Hero Section */}
      {heroMovie && (
        <section className="relative h-screen min-h-[600px] overflow-hidden">
          {/* Backdrop Image */}
          <div className="absolute inset-0">
            <Image
              src={getBackdropUrl(heroMovie.backdrop_path)}
              alt={heroMovie.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
          </div>

          {/* Hero Content */}
          <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-end pb-16">
            <div className="max-w-xl fade-in">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 rounded-md bg-primary/20 text-primary text-xs font-semibold">
                  🔥 Trending
                </span>
                {heroMovie.vote_average > 0 && (
                  <span className="flex items-center gap-1 text-gold text-sm font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    {heroMovie.vote_average.toFixed(1)}
                  </span>
                )}
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
                {heroMovie.title}
              </h2>
              <p className="text-text-secondary text-sm sm:text-base line-clamp-3 mb-6">
                {heroMovie.overview}
              </p>
              <div className="flex gap-3">
                <Link
                  href={`/movie/${heroMovie.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary-hover text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/30"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  View Details
                </Link>
                <Link
                  href={`/movie/${heroMovie.id}/book`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass text-foreground font-semibold text-sm hover:bg-surface-hover transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  Book Tickets
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {error ? (
          <div className="text-center py-16 fade-in">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm hover:bg-primary-hover transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Trending Movies */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Trending Movies</h2>
                  <p className="text-text-muted text-sm mt-1">This week&apos;s most popular movies</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  🎬 Movies
                </span>
              </div>

              {loading ? (
                <SkeletonGrid count={6} />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 stagger-children">
                  {trendingMovies.slice(0, 12).map((movie) => (
                    <MovieCard
                      key={movie.id}
                      id={movie.id}
                      title={movie.title || movie.name || 'Untitled'}
                      posterPath={movie.poster_path}
                      rating={movie.vote_average}
                      year={movie.release_date?.split('-')[0]}
                      mediaType="movie"
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Trending TV Shows */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Trending TV Shows</h2>
                  <p className="text-text-muted text-sm mt-1">Popular shows everyone is watching</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">
                  📺 TV Shows
                </span>
              </div>

              {loading ? (
                <SkeletonGrid count={6} />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 stagger-children">
                  {trendingTV.slice(0, 12).map((show) => (
                    <MovieCard
                      key={show.id}
                      id={show.id}
                      title={show.name || show.title || 'Untitled'}
                      posterPath={show.poster_path}
                      rating={show.vote_average}
                      year={show.first_air_date?.split('-')[0]}
                      mediaType="tv"
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-text-muted text-sm">
          © {new Date().getFullYear()} CineVerse. Built with TMDb API. All movie data is sourced from{' '}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            The Movie Database
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
