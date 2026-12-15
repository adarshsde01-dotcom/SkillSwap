import React, { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { Avatar } from '../ui/Avatar';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';

export const SettingsPage: React.FC = () => {
  const {
    state,
    activeMember,
    activeCredits,
    theme,
    setTheme,
    updatePreferences,
    resetDemoData,
  } = useSkillSwap();

  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
          Manage appearance, notification preferences, and demo workspace data.
        </p>
      </div>

      {/* Active Profile Summary */}
      <section className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={activeMember.avatarUrl} name={activeMember.name} size="xl" />
            <div>
              <h3 className="font-display text-lg font-semibold text-[#171923] dark:text-[#F1F5F9]">
                {activeMember.name}
              </h3>
              <p className="text-sm text-[#737B8C] dark:text-[#94A3B8]">
                {activeMember.role} · {activeMember.department}
              </p>
              <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                Joined {activeMember.joinedDate}
                {activeMember.rollNumber ? ` · Roll No. ${activeMember.rollNumber}` : ''}
              </p>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-right shrink-0">
            <p className="text-[11px] font-medium text-[#737B8C] dark:text-[#94A3B8]">
              Wallet Balance
            </p>
            <p className="font-display text-xl font-bold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums">
              {activeCredits} credits
            </p>
          </div>
        </div>

        <p className="mt-4 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
          {activeMember.bio}
        </p>
      </section>

      {/* Theme Preferences */}
      <section className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
            Appearance
          </h3>
          <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
            Theme selection is persisted automatically in LocalStorage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
              theme === 'light'
                ? 'border-[#5146E5] bg-[#5146E5]/8'
                : 'border-[#E8EAF0] dark:border-[#23283B] hover:border-[#737B8C]/40'
            }`}
          >
            <Sun className="w-5 h-5 text-[#5146E5]" />
            <div>
              <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                Light Mode
              </p>
              <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
                High-clarity daylight workspace
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
              theme === 'dark'
                ? 'border-[#635BFF] bg-[#635BFF]/15'
                : 'border-[#E8EAF0] dark:border-[#23283B] hover:border-[#737B8C]/40'
            }`}
          >
            <Moon className="w-5 h-5 text-[#A5B4FC]" />
            <div>
              <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                Dark Mode
              </p>
              <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
                Low-glare evening contrast
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Notification Toggles */}
      <section className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
          Workspace Preferences
        </h3>

        <div className="divide-y divide-[#E8EAF0] dark:divide-[#23283B]">
          {[
            {
              key: 'sessionReminders' as const,
              title: 'Session reminders',
              desc: 'Notify before upcoming 1:1 sessions and 2-hour refund cutoffs.',
            },
            {
              key: 'walletAlerts' as const,
              title: 'Wallet & credit settlement alerts',
              desc: 'Record notifications for credit payouts, debits, and refunds.',
            },
            {
              key: 'weeklyDigest' as const,
              title: 'Weekly skill match digest',
              desc: 'Surface newly published offers matching your learning goals.',
            },
          ].map((item) => {
            const enabled = state.preferences[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-[#171923] dark:text-[#F1F5F9]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => updatePreferences({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    enabled ? 'bg-[#5146E5]' : 'bg-[#E8EAF0] dark:bg-[#23283B]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                      enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Demo Data Reset */}
      <section className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
            Demo Workspace Data
          </h3>
          <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8]">
            Restore initial seeded skill offers, bookings, and wallet ledger balances in LocalStorage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5484D]/30 text-[#E5484D] hover:bg-[#E5484D]/8 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Demo Data</span>
        </button>
      </section>

      <ConfirmationDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Demo Workspace?"
        description="This will restore all demo members, skill offers, bookings, and credit ledger transactions to their initial state."
        confirmLabel="Reset Workspace"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
};
