import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

interface MonthSwitcherProps {
  monthIndex: number;
  onChange: (nextIndex: number) => void;
}

export const MonthSwitcher: React.FC<MonthSwitcherProps> = ({ monthIndex, onChange }) => {
  return (
    <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50/80 p-0.5">
      <button
        type="button"
        onClick={() => onChange((monthIndex + 11) % 12)}
        className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:bg-white hover:text-zinc-900 hover:shadow-sm transition-all"
        title="Previous month"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>
      <span className="w-24 text-center text-xs font-semibold text-zinc-800">
        {MONTH_NAMES[monthIndex]}
      </span>
      <button
        type="button"
        onClick={() => onChange((monthIndex + 1) % 12)}
        className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:bg-white hover:text-zinc-900 hover:shadow-sm transition-all"
        title="Next month"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
