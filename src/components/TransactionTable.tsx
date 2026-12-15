import React from 'react';
import { WalletTransaction } from '../types';
import { formatTimestamp } from '../utils/skillswapEngine';
import { StatusBadge } from './ui/StatusBadge';
import { EmptyState } from './ui/EmptyState';
import { Receipt } from 'lucide-react';

interface TransactionTableProps {
  transactions: WalletTransaction[];
  compact?: boolean;
}

const TYPE_LABELS: Record<WalletTransaction['type'], string> = {
  welcome_bonus: 'Starter Grant',
  session_earning: 'Session Earning',
  booking_debit: 'Session Booking',
  cancellation_refund: 'Cancellation Refund',
};

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  compact = false,
}) => {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No wallet transactions yet"
        description="Bookings, session teaching payouts, and cancellation refunds will appear here in chronological order."
      />
    );
  }

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC]/70 dark:bg-[#191D2D]/60 text-[12px] font-semibold text-[#737B8C] dark:text-[#94A3B8]">
              <th className="py-3 px-4 whitespace-nowrap">Transaction Type</th>
              <th className="py-3 px-4 whitespace-nowrap">Related Session</th>
              {!compact && <th className="py-3 px-4 whitespace-nowrap">Date & Time</th>}
              <th className="py-3 px-4 text-right whitespace-nowrap">Credits</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EAF0] dark:divide-[#23283B] text-sm">
            {transactions.map((txn) => {
              const isCreditIn = txn.amount > 0;
              return (
                <tr
                  key={txn.id}
                  className="hover:bg-[#F7F8FC]/60 dark:hover:bg-[#191D2D]/50 transition-colors"
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-medium text-[#171923] dark:text-[#F1F5F9]">
                      {TYPE_LABELS[txn.type]}
                    </div>
                    <div className="font-mono text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                      {txn.id}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 min-w-[200px]">
                    <div className="font-medium text-[#171923] dark:text-[#F1F5F9] line-clamp-1">
                      {txn.relatedSessionTitle}
                    </div>
                    {txn.relatedBookingId && (
                      <div className="font-mono text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                        {txn.relatedBookingId}
                      </div>
                    )}
                  </td>
                  {!compact && (
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                      {formatTimestamp(txn.timestampISO)}
                    </td>
                  )}
                  <td
                    className={`py-3.5 px-4 text-right whitespace-nowrap font-mono font-semibold tabular-nums ${
                      isCreditIn
                        ? 'text-[#16A36A] dark:text-[#4ADE80]'
                        : 'text-[#E5484D] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {isCreditIn ? `+${txn.amount}` : `${txn.amount}`} cr
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <StatusBadge status={txn.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
