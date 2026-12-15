import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  RotateCcw,
  Ban,
} from 'lucide-react';

export type BadgeVariant =
  | 'Upcoming'
  | 'Completed'
  | 'Cancelled'
  | 'Refunded'
  | 'Active'
  | 'Paused'
  | 'Fully Booked';

interface StatusBadgeProps {
  status: BadgeVariant;
  className?: string;
}

const STYLES: Record<
  BadgeVariant,
  {
    wrapper: string;
    icon: React.ReactNode;
  }
> = {
  Upcoming: {
    wrapper:
      'bg-[#3878F6]/10 text-[#2563EB] dark:bg-[#3878F6]/15 dark:text-[#93C5FD] border-[#3878F6]/20 dark:border-[#3878F6]/30',
    icon: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  Completed: {
    wrapper:
      'bg-[#16A36A]/10 text-[#15803D] dark:bg-[#16A36A]/15 dark:text-[#4ADE80] border-[#16A36A]/20 dark:border-[#16A36A]/30',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  Active: {
    wrapper:
      'bg-[#16A36A]/10 text-[#15803D] dark:bg-[#16A36A]/15 dark:text-[#4ADE80] border-[#16A36A]/20 dark:border-[#16A36A]/30',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  Cancelled: {
    wrapper:
      'bg-[#E5484D]/10 text-[#DC2626] dark:bg-[#E5484D]/15 dark:text-[#FCA5A5] border-[#E5484D]/20 dark:border-[#E5484D]/30',
    icon: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  Refunded: {
    wrapper:
      'bg-[#5146E5]/10 text-[#5146E5] dark:bg-[#635BFF]/15 dark:text-[#A5B4FC] border-[#5146E5]/20 dark:border-[#635BFF]/30',
    icon: <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  Paused: {
    wrapper:
      'bg-[#737B8C]/10 text-[#525866] dark:bg-[#94A3B8]/15 dark:text-[#CBD5E1] border-[#E8EAF0] dark:border-[#23283B]',
    icon: <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
  'Fully Booked': {
    wrapper:
      'bg-[#737B8C]/10 text-[#525866] dark:bg-[#94A3B8]/15 dark:text-[#CBD5E1] border-[#E8EAF0] dark:border-[#23283B]',
    icon: <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const cfg = STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.wrapper} ${className}`}
    >
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};
