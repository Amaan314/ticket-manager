'use client';

import React, { useMemo, useCallback } from 'react';
import { ROW_LABELS, SEAT_PRICES } from '@/data/cinemas';
import type { SeatType, SeatStatus } from '@/types';

interface SeatData {
  type: SeatType;
  status: SeatStatus;
}

interface SeatGridProps {
  grid: SeatData[][];
  selectedSeats: Set<string>;
  onSeatToggle: (label: string, type: SeatType) => void;
}

export default function SeatGrid({ grid, selectedSeats, onSeatToggle }: SeatGridProps) {
  const getSeatLabel = useCallback((row: number, col: number) => {
    return `${ROW_LABELS[row]}${col + 1}`;
  }, []);

  const getSeatColor = useCallback(
    (row: number, col: number, type: SeatType, status: SeatStatus) => {
      const label = getSeatLabel(row, col);
      if (selectedSeats.has(label)) {
        return 'bg-primary text-white shadow-lg shadow-primary/30 scale-110';
      }
      if (status === 'booked') {
        return 'bg-seat-booked text-text-muted/30 cursor-not-allowed opacity-40';
      }
      switch (type) {
        case 'vip':
          return 'bg-gold/20 border-gold/40 text-gold hover:bg-gold/30 hover:scale-105';
        case 'premium':
          return 'bg-accent/20 border-accent/40 text-accent hover:bg-accent/30 hover:scale-105';
        default:
          return 'bg-seat-available border-border text-text-secondary hover:bg-surface-hover hover:scale-105';
      }
    },
    [selectedSeats, getSeatLabel]
  );

  const typeLabels = useMemo(
    () => [
      { label: 'VIP', color: 'bg-gold/20 border-gold/40', text: 'text-gold', price: SEAT_PRICES.vip },
      { label: 'Premium', color: 'bg-accent/20 border-accent/40', text: 'text-accent', price: SEAT_PRICES.premium },
      { label: 'Regular', color: 'bg-seat-available border-border', text: 'text-text-secondary', price: SEAT_PRICES.regular },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {/* Screen */}
      <div className="text-center space-y-2">
        <div className="screen-effect h-8 mx-auto max-w-md rounded-t-xl" />
        <p className="text-xs text-text-muted uppercase tracking-widest">Screen</p>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto py-4">
        <div className="flex flex-col items-center gap-2 min-w-fit mx-auto">
          {grid.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-1.5">
              {/* Row Label */}
              <span className="w-6 text-xs text-text-muted font-medium text-center">
                {ROW_LABELS[rowIdx]}
              </span>

              {/* Seats */}
              <div className="flex gap-1.5">
                {row.map((seat, colIdx) => {
                  const label = getSeatLabel(rowIdx, colIdx);
                  const isBooked = seat.status === 'booked';
                  const isSelected = selectedSeats.has(label);

                  return (
                    <button
                      key={colIdx}
                      disabled={isBooked}
                      onClick={() => onSeatToggle(label, seat.type)}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-t-lg border text-[10px] font-medium transition-all duration-200 ${getSeatColor(
                        rowIdx,
                        colIdx,
                        seat.type,
                        seat.status
                      )} ${isSelected ? 'pulse-glow' : ''}`}
                      title={`${label} - ${seat.type.charAt(0).toUpperCase() + seat.type.slice(1)} (₹${SEAT_PRICES[seat.type]})`}
                      aria-label={`Seat ${label}, ${seat.type}, ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}`}
                    >
                      {colIdx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Row Label Right */}
              <span className="w-6 text-xs text-text-muted font-medium text-center">
                {ROW_LABELS[rowIdx]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        {typeLabels.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className={`w-6 h-6 rounded-t-lg border ${item.color}`} />
            <span className={`text-xs ${item.text}`}>
              {item.label} (₹{item.price})
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-primary" />
          <span className="text-xs text-primary">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-t-lg bg-seat-booked opacity-40" />
          <span className="text-xs text-text-muted">Booked</span>
        </div>
      </div>
    </div>
  );
}
