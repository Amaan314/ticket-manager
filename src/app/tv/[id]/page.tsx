'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/Navbar';
import { SkeletonDetail, Spinner } from '@/components/Loader';
import { getTVDetails, getImageUrl, getBackdropUrl } from '@/lib/tmdb';
import type { TVShowDetails } from '@/types';
import Image from 'next/image';

export default function TVDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const [show, setShow] = useState<TVShowDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tvId = Number(params.id);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!isLoggedIn || !tvId) return;

    async function fetchData() {
      try {
        const tvData = await getTVDetails(tvId);
        setShow(tvData);
      } catch (err) {
        console.error('Failed to fetch TV show:', err);
        setError('Failed to load TV show details.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [isLoggedIn, tvId]);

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

      {loading ? (
        <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SkeletonDetail />
        </div>
      ) : error || !show ? (
        <div className="pt-20 text-center py-16">
          <p className="text-red-400 mb-4">{error || 'TV show not found'}</p>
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
              {show.backdrop_path ? (
                <Image
                  src={getBackdropUrl(show.backdrop_path)}
                  alt={show.name}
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
                    src={getImageUrl(show.poster_path)}
                    alt={show.name}
                    fill
                    sizes="224px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="flex-1 space-y-5 fade-in">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-white">{show.name}</h1>
                  {show.tagline && (
                    <p className="text-text-muted italic mt-2">&ldquo;{show.tagline}&rdquo;</p>
                  )}
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-3">
                  {show.vote_average > 0 && (
                    <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold/10 text-gold text-sm font-semibold">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {show.vote_average.toFixed(1)}
                    </span>
                  )}
                  <span className="px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-sm font-medium">
                    📺 TV Series
                  </span>
                  {show.first_air_date && (
                    <span className="px-3 py-1.5 rounded-lg bg-surface text-text-secondary text-sm">
                      {new Date(show.first_air_date).getFullYear()}
                    </span>
                  )}
                  {show.status && (
                    <span className={`px-3 py-1.5 rounded-lg text-sm ${
                      show.status === 'Returning Series'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-surface text-text-secondary'
                    }`}>
                      {show.status}
                    </span>
                  )}
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-2">
                  {show.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-3 py-1 rounded-full bg-accent/10 text-accent text-sm border border-accent/20"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>

                {/* Seasons & Episodes */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="glass rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold gradient-text">{show.number_of_seasons}</p>
                    <p className="text-xs text-text-muted mt-1">Seasons</p>
                  </div>
                  <div className="glass rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold gradient-text">{show.number_of_episodes}</p>
                    <p className="text-xs text-text-muted mt-1">Episodes</p>
                  </div>
                  <div className="glass rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gold">{show.vote_average.toFixed(1)}</p>
                    <p className="text-xs text-text-muted mt-1">Rating</p>
                  </div>
                </div>

                {/* Overview */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Overview</h3>
                  <p className="text-text-secondary leading-relaxed">{show.overview}</p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
