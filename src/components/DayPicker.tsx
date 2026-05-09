'use client';

import { format, addDays, subDays, eachDayOfInterval, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

interface DayPickerProps {
  selectedDate: string;
}

export default function DayPicker({ selectedDate }: DayPickerProps) {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  const today = new Date();
  const days = eachDayOfInterval({ start: subDays(today, 3), end: addDays(today, 10) });

  useEffect(() => {
    // Scroll selected day into view on mount
    selectedRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [selectedDate]);

  return (
    <div className="sticky top-14 z-40 bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-gray-800 py-3">
      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto px-4 no-scrollbar"
      >
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const selected = dateStr === selectedDate;
          const today_ = isToday(day);

          return (
            <button
              key={dateStr}
              ref={selected ? selectedRef : undefined}
              onClick={() => router.push(`/?date=${dateStr}`)}
              className={`flex flex-col items-center px-3 py-2 rounded-xl min-w-[52px] transition-all duration-150 flex-shrink-0 ${
                selected
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30'
                  : 'text-gray-500 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider">
                {today_ ? 'Auj' : format(day, 'EEE', { locale: fr }).slice(0, 3)}
              </span>
              <span className={`text-lg font-bold leading-tight ${today_ && !selected ? 'text-violet-400' : ''}`}>
                {format(day, 'd')}
              </span>
              <span className="text-[10px] uppercase tracking-wider opacity-70">
                {format(day, 'MMM', { locale: fr })}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
