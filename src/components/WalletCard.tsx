import React from 'react';
import { Coins, ArrowDownLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface WalletCardProps {
  available: number;
  totalEarned: number;
  totalSpent: number;
  memberName: string;
}

export const WalletCard: React.FC<WalletCardProps> = ({
  available,
  totalEarned,
  totalSpent,
  memberName,
}) => {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
            <Coins className="w-4 h-4 text-[#5146E5] dark:text-[#A5B4FC]" aria-hidden="true" />
            <span>Time-Credit Balance · {memberName}</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-display text-4xl sm:text-[44px] leading-none font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] tabular-nums">
              {available}
            </span>
            <span className="text-sm font-medium text-[#737B8C] dark:text-[#94A3B8]">
              {available === 1 ? 'Credit Available' : 'Credits Available'}
            </span>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#737B8C] dark:text-[#94A3B8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A] shrink-0" aria-hidden="true" />
            <span>100% refund 2h+ ahead · 50% refund (rounded down) under 2h</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:border-l lg:border-[#E8EAF0] lg:dark:border-[#23283B] lg:pl-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
              <ArrowDownLeft className="w-3.5 h-3.5 text-[#16A36A]" aria-hidden="true" />
              <span>Total Credited</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#16A36A] tabular-nums">
              +{totalEarned}
            </p>
            <p className="mt-0.5 text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
              Teaching & starter grants
            </p>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E5484D]" aria-hidden="true" />
              <span>Net Spent</span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
              {totalSpent}
            </p>
            <p className="mt-0.5 text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
              After cancellation refunds
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
