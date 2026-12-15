import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Coins,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
  CheckCheck,
} from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { DashboardTab } from '../../types';
import { formatRelativeTime, getMemberAvailableCredits } from '../../utils/skillswapEngine';
import { Avatar } from '../ui/Avatar';

interface NavbarProps {
  activeTab: DashboardTab;
  onOpenMobileSidebar: () => void;
  onNavigateTab: (tab: DashboardTab) => void;
}

const TAB_TITLES: Record<DashboardTab, string> = {
  overview: 'Overview',
  marketplace: 'Skill Marketplace',
  wallet: 'My Wallet',
  sessions: 'My Sessions',
  mentor: 'Mentor Desk',
  leaderboard: 'Leaderboard',
  settings: 'Settings',
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onOpenMobileSidebar,
  onNavigateTab,
}) => {
  const {
    state,
    activeMember,
    activeCredits,
    authUser,
    isDemoMode,
    switchMember,
    signOutAccount,
    setViewMode,
    theme,
    toggleTheme,
    markAllNotificationsRead,
  } = useSkillSwap();

  const [memberMenuOpen, setMemberMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const memberRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const memberNotifications = state.notifications
    .filter((n) => n.memberId === activeMember.id)
    .sort((a, b) => new Date(b.timestampISO).getTime() - new Date(a.timestampISO).getTime());

  const unreadCount = memberNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (memberRef.current && !memberRef.current.contains(e.target as Node)) {
        setMemberMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#FFFFFF]/95 dark:bg-[#121521]/95 backdrop-blur-md border-b border-[#E8EAF0] dark:border-[#23283B] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1.5 rounded-lg text-[#737B8C] hover:text-[#171923] hover:bg-[#F8F9FC] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9] dark:hover:bg-[#191D2D]"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#737B8C] dark:text-[#94A3B8]">SkillSwap</span>
          <span className="hidden sm:inline text-[#737B8C] dark:text-[#94A3B8]" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Live Wallet Quick Link */}
        <button
          type="button"
          onClick={() => onNavigateTab('wallet')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F9FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] hover:border-[#5146E5]/40 text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums transition-colors whitespace-nowrap shrink-0"
          title="View Credit Wallet"
        >
          <Coins className="w-3.5 h-3.5 text-[#5146E5] dark:text-[#A5B4FC]" aria-hidden="true" />
          <span>{activeCredits} credits</span>
        </button>

        {/* Student Roll Number Badge (visible on all pages & screen sizes) */}
        <div
          title="Adarsh Sharma · Roll No. 2601030110"
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-[#5146E5]/[0.07] dark:bg-[#635BFF]/15 border border-[#5146E5]/20 dark:border-[#635BFF]/30 text-[11px] sm:text-xs font-mono font-semibold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums whitespace-nowrap shrink-0"
        >
          <span className="hidden xl:inline font-sans font-medium text-[#171923] dark:text-[#F1F5F9]">
            Adarsh Sharma ·
          </span>
          <span>Roll No. 2601030110</span>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-1.5 sm:p-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#191D2D] text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9] transition-colors shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="relative p-1.5 sm:p-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#191D2D] text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9] transition-colors shrink-0"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5146E5] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] shadow-xl z-40 overflow-hidden animate-panel-enter">
              <div className="px-4 py-3 border-b border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E8EAF0] dark:divide-[#23283B]">
                {memberNotifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-[#737B8C] dark:text-[#94A3B8]">
                    No activity notifications yet.
                  </p>
                ) : (
                  memberNotifications.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 ${
                        !n.read ? 'bg-[#5146E5]/[0.04] dark:bg-[#635BFF]/[0.08]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9]">
                          {n.title}
                        </p>
                        <span className="text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums shrink-0">
                          {formatRelativeTime(n.timestampISO)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Member Switcher & Account Menu */}
        <div className="relative" ref={memberRef}>
          <button
            type="button"
            onClick={() => setMemberMenuOpen((v) => !v)}
            aria-label="Switch member or account options"
            className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#191D2D] hover:border-[#5146E5]/40 transition-colors"
          >
            <Avatar src={activeMember.avatarUrl} name={activeMember.name} size="sm" />
            <div className="hidden md:block text-left min-w-0">
              <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] leading-tight truncate max-w-[125px]">
                {activeMember.name}
              </p>
              <p className="text-[10px] text-[#737B8C] dark:text-[#94A3B8] leading-tight truncate max-w-[125px]">
                {authUser && !isDemoMode ? authUser.email : 'Demo Member'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#737B8C] dark:text-[#94A3B8]" />
          </button>

          {memberMenuOpen && (
            <div className="absolute right-0 mt-2 w-76 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] shadow-xl z-40 overflow-hidden animate-panel-enter">
              <div className="px-4 py-2.5 border-b border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-between">
                <p className="text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
                  Switch Member Workspace
                </p>
              </div>
              <div className="p-1.5 space-y-0.5 max-h-72 overflow-y-auto">
                {state.members.map((member) => {
                  const credits = getMemberAvailableCredits(state.transactions, member.id);
                  const isCurrent = member.id === activeMember.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => {
                        switchMember(member.id);
                        setMemberMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                        isCurrent
                          ? 'bg-[#5146E5]/10 dark:bg-[#635BFF]/15'
                          : 'hover:bg-[#F8F9FC] dark:hover:bg-[#191D2D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={member.avatarUrl} name={member.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                            {member.name}
                          </p>
                          <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8] truncate">
                            {member.id === authUser?.uid ? 'Signed-in Account' : member.department}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums shrink-0">
                        {credits} cr
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-2 border-t border-[#E8EAF0] dark:border-[#23283B] bg-[#F8F9FC]/70 dark:bg-[#191D2D]/50">
                {authUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMemberMenuOpen(false);
                      void signOutAccount();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#E5484D] hover:bg-[#E5484D]/8 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMemberMenuOpen(false);
                      setViewMode('signin');
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:bg-[#5146E5]/8 transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In / Create Account</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
