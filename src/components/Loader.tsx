'use client';

import React from 'react';

interface SkeletonCardProps {
  count?: number;
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl bg-surface border border-border/50 overflow-hidden">
      <div className="aspect-[2/3] skeleton" />
      <div className="p-3 space-y-2">
        <div className="h-4 skeleton w-3/4" />
        <div className="h-3 skeleton w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: SkeletonCardProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div className="space-y-6 fade-in">
      <div className="h-[400px] skeleton w-full rounded-xl" />
      <div className="flex gap-6">
        <div className="w-48 aspect-[2/3] skeleton shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="h-8 skeleton w-3/4" />
          <div className="h-4 skeleton w-1/2" />
          <div className="h-4 skeleton w-full" />
          <div className="h-4 skeleton w-full" />
          <div className="h-4 skeleton w-2/3" />
        </div>
      </div>
    </div>
  );
}

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex items-center justify-center p-8">
      <div
        className={`${sizeClasses[size]} border-primary/30 border-t-primary rounded-full animate-spin`}
      />
    </div>
  );
}
