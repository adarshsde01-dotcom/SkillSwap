import React, { useState } from 'react';
import {
  Briefcase,
  CalendarCheck2,
  LayoutDashboard,
  Store,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { DashboardTab, SkillCategory, SkillOffer } from '../types';
import { CreateOfferModal } from './CreateOfferModal';
import { Navbar } from './layout/Navbar';
import { Sidebar } from './layout/Sidebar';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MentorDeskPage } from './pages/MentorDeskPage';
import { OverviewPage } from './pages/OverviewPage';
import { SessionsPage } from './pages/SessionsPage';
import { SettingsPage } from './pages/SettingsPage';
import { WalletPage } from './pages/WalletPage';
import { SkillDetailModal } from './SkillDetailModal';

interface DashboardAppProps {
  initialMarketplaceCategory?: SkillCategory | 'All';
}

const MOBILE_TABS: {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Explore', icon: Store },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'sessions', label: 'Sessions', icon: CalendarCheck2 },
  { id: 'mentor', label: 'Mentor', icon: Briefcase },
];

const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-8 w-56 rounded-lg bg-[#E8EAF0] dark:bg-[#191D2D]" />
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className="h-28 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B]"
        />
      ))}
    </div>
    <div className="h-64 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B]" />
  </div>
);

export const DashboardApp: React.FC<DashboardAppProps> = ({
  initialMarketplaceCategory = 'All',
}) => {
  const {
    state,
    activeMember,
    activeTab,
    setActiveTab,
    setViewMode,
    isSwitchingMember,
  } = useSkillSwap();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);
  const [createOfferOpen, setCreateOfferOpen] = useState(false);

  const upcomingCount = state.bookings.filter(
    (b) =>
      b.status === 'Upcoming' &&
      (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
  ).length;

  const incomingMentorCount = state.bookings.filter(
    (b) => b.status === 'Upcoming' && b.mentorId === activeMember.id
  ).length;

  return (
    <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#0B0D14] text-[#171923] dark:text-[#F1F5F9]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onBackToLanding={() => setViewMode('landing')}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        upcomingCount={upcomingCount}
        incomingMentorCount={incomingMentorCount}
      />

      <div className="lg:pl-[250px] flex flex-col min-h-screen">
        <Navbar
          activeTab={activeTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onNavigateTab={setActiveTab}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-10 max-w-7xl w-full mx-auto">
          {isSwitchingMember ? (
            <DashboardSkeleton />
          ) : (
            <div key={activeTab} className="animate-panel-enter">
              {activeTab === 'overview' && (
                <OverviewPage
                  onNavigateTab={setActiveTab}
                  onSelectOffer={(offer) => setSelectedOffer(offer)}
                  onOpenCreateOffer={() => setCreateOfferOpen(true)}
                />
              )}
              {activeTab === 'marketplace' && (
                <MarketplacePage
                  initialCategory={initialMarketplaceCategory}
                  onSelectOffer={(offer) => setSelectedOffer(offer)}
                />
              )}
              {activeTab === 'wallet' && <WalletPage />}
              {activeTab === 'sessions' && (
                <SessionsPage onExploreMarketplace={() => setActiveTab('marketplace')} />
              )}
              {activeTab === 'mentor' && (
                <MentorDeskPage onOpenCreateOffer={() => setCreateOfferOpen(true)} />
              )}
              {activeTab === 'leaderboard' && <LeaderboardPage />}
              {activeTab === 'settings' && <SettingsPage />}
            </div>
          )}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation (h-14 = 56px, well within 15% mobile height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#FFFFFF]/95 dark:bg-[#121521]/95 backdrop-blur-sm border-t border-[#E8EAF0] dark:border-[#23283B] grid grid-cols-5"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-[#5146E5] dark:text-[#A5B4FC]'
                  : 'text-[#737B8C] dark:text-[#94A3B8]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <SkillDetailModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
        onBookedNavigate={() => setActiveTab('sessions')}
      />

      <CreateOfferModal
        isOpen={createOfferOpen}
        onClose={() => setCreateOfferOpen(false)}
      />
    </div>
  );
};
