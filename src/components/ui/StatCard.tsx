import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'blue' | 'green' | 'neutral';
  onClick?: () => void;
}

const ACCENT_ICON: Record<NonNullable<StatCardProps['accent']>, string> = {
  indigo: 'bg-[#5146E5]/10 text-[#5146E5] dark:bg-[#635BFF]/15 dark:text-[#A5B4FC]',
  blue: 'bg-[#3878F6]/10 text-[#3878F6] dark:bg-[#3878F6]/15 dark:text-[#93C5FD]',
  green: 'bg-[#16A36A]/10 text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#4ADE80]',
  neutral: 'bg-[#F7F8FC] text-[#737B8C] dark:bg-[#191D2D] dark:text-[#94A3B8]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'indigo',
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-150 ${
        onClick
          ? 'hover:border-[#5146E5]/40 dark:hover:border-[#635BFF]/50 hover:shadow-sm hover:-translate-y-0.5 cursor-pointer'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-[#737B8C] dark:text-[#94A3B8]">
          {label}
        </span>
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${ACCENT_ICON[accent]}`}
        >
          <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-[28px] leading-none font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] tabular-nums">
          {value}
        </span>
      </div>
      {sublabel && (
        <p className="mt-2.5 text-xs text-[#737B8C] dark:text-[#94A3B8] truncate">{sublabel}</p>
      )}
    </Wrapper>
  );
};
