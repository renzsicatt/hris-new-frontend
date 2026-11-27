import React from 'react';

export type BadgeVariant =
  | 'approved'
  | 'pending'
  | 'disapproved'
  | 'navy'
  | 'info'
  | 'neutral'
  | 'emerald'
  | 'teal'
  | 'sky'
  | 'amber'
  | 'slate';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200/80',
  amber: 'bg-amber-50 text-amber-700 border border-amber-200/80',
  disapproved: 'bg-rose-50 text-rose-700 border border-rose-200/80',
  navy: 'bg-[#0E4194] text-white border border-[#0E4194] font-mono',
  info: 'bg-blue-50 text-blue-700 border border-blue-200/80',
  teal: 'bg-blue-50 text-blue-700 border border-blue-200/80',
  sky: 'bg-sky-50 text-sky-700 border border-sky-200/80',
  neutral: 'bg-slate-100 text-slate-700 border border-slate-200/80',
  slate: 'bg-slate-100 text-slate-700 border border-slate-200/80',
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', children, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
