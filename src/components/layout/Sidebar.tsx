import React from 'react';
import {
  LayoutDashboard,
  Store,
  Wallet,
  CalendarCheck2,
  Briefcase,
  Trophy,
  Settings,
  ArrowLeft,
  LogIn,
  LogOut,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { DashboardTab } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onBackToLanding: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  upcomingCount: number;
  incomingMentorCount: number;
}

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck2 },
  { id: 'mentor', label: 'Mentor Desk', icon: Briefcase },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onBackToLanding,
  mobileOpen,
  onCloseMobile,
  upcomingCount,
  incomingMentorCount,
}) => {
  const { authUser, signOutAccount, setViewMode } = useSkillSwap();

  const navContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] dark:bg-[#121521] border-r border-[#E8EAF0] dark:border-[#23283B] w-[250px]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8EAF0] dark:border-[#23283B] shrink-0">
        <button
          type="button"
          onClick={onBackToLanding}
          className="text-left focus-visible:outline-none"
          title="Return to SkillSwap landing page"
        >
          <BrandLogo />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badgeCount =
            item.id === 'sessions'
              ? upcomingCount
              : item.id === 'mentor'
              ? incomingMentorCount
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#5146E5]/10 text-[#5146E5] dark:bg-[#635BFF]/18 dark:text-[#A5B4FC]'
                  : 'text-[#737B8C] dark:text-[#94A3B8] hover:bg-[#F8F9FC] dark:hover:bg-[#191D2D] hover:text-[#171923] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {badgeCount > 0 && (
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-[#5146E5] text-white dark:bg-[#635BFF]'
                      : 'bg-[#F8F9FC] dark:bg-[#191D2D] text-[#737B8C] dark:text-[#94A3B8]'
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E8EAF0] dark:border-[#23283B] space-y-1.5 shrink-0">
        {authUser ? (
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              void signOutAccount();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#E5484D] hover:bg-[#E5484D]/8 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              setViewMode('signin');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5146E5] dark:text-[#A5B4FC] hover:bg-[#5146E5]/8 transition-colors"
          >
            <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sign In / Register</span>
          </button>
        )}

        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] hover:bg-[#F8F9FC] dark:hover:bg-[#191D2D] hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Landing Page</span>
        </button>

        <div className="px-3 pt-2 border-t border-[#E8EAF0] dark:border-[#23283B] text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
          <p className="font-medium text-[#171923] dark:text-[#F1F5F9]">Adarsh Sharma</p>
          <p className="font-mono tabular-nums">Roll No. 2601030110</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[250px]">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-[#171923]/40 dark:bg-black/60"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
