import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { TransactionType } from '../../types';
import {
  exportLedgerToCSV,
  getMemberTransactions,
  getMemberWalletSummary,
} from '../../utils/skillswapEngine';
import { TransactionTable } from '../TransactionTable';
import { WalletCard } from '../WalletCard';

const FILTER_OPTIONS: { label: string; value: 'all' | TransactionType }[] = [
  { label: 'All Activity', value: 'all' },
  { label: 'Earnings', value: 'session_earning' },
  { label: 'Bookings', value: 'booking_debit' },
  { label: 'Refunds', value: 'cancellation_refund' },
];

export const WalletPage: React.FC = () => {
  const { state, activeMember, pushToast } = useSkillSwap();
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');

  const allTransactions = useMemo(
    () => getMemberTransactions(state.transactions, activeMember.id),
    [state.transactions, activeMember.id]
  );

  const summary = useMemo(
    () => getMemberWalletSummary(state.transactions, activeMember.id),
    [state.transactions, activeMember.id]
  );

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'all') return allTransactions;
    return allTransactions.filter((t) => t.type === typeFilter);
  }, [allTransactions, typeFilter]);

  const handleExport = () => {
    exportLedgerToCSV(filteredTransactions, activeMember.name);
    pushToast({
      type: 'success',
      title: 'Ledger exported',
      message: `Downloaded ${filteredTransactions.length} transactions as CSV.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
            Credit Wallet
          </h2>
          <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
            Verified time-credit ledger for {activeMember.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filteredTransactions.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] hover:border-[#5146E5]/40 disabled:opacity-50 text-sm font-medium text-[#171923] dark:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-[#5146E5] dark:text-[#A5B4FC]" />
          <span>Export CSV</span>
        </button>
      </div>

      <WalletCard
        available={summary.available}
        totalEarned={summary.totalEarned}
        totalSpent={summary.totalSpent}
        memberName={activeMember.name}
      />

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] overflow-x-auto">
            {FILTER_OPTIONS.map((opt) => {
              const active = typeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#5146E5] text-white'
                      : 'text-[#737B8C] dark:text-[#94A3B8] hover:text-[#171923] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
            {filteredTransactions.length}{' '}
            {filteredTransactions.length === 1 ? 'ledger entry' : 'ledger entries'}
          </p>
        </div>

        <TransactionTable transactions={filteredTransactions} />
      </div>
    </div>
  );
};
