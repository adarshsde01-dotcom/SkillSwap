import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Coins,
  Plus,
  Store,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { DashboardTab, SkillOffer } from '../../types';
import {
  formatSlotDateTime,
  getAvailableSlots,
  getMemberTransactions,
  getMentorStats,
  getTimeGreeting,
} from '../../utils/skillswapEngine';
import { MentorCard } from '../MentorCard';
import { SkillCard } from '../SkillCard';
import { TransactionTable } from '../TransactionTable';
import { Avatar } from '../ui/Avatar';
import { EmptyState } from '../ui/EmptyState';
import { StatCard } from '../ui/StatCard';
import { StatusBadge } from '../ui/StatusBadge';

interface OverviewPageProps {
  onNavigateTab: (tab: DashboardTab) => void;
  onSelectOffer: (offer: SkillOffer) => void;
  onOpenCreateOffer: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigateTab,
  onSelectOffer,
  onOpenCreateOffer,
}) => {
  const { state, activeMember, activeCredits } = useSkillSwap();

  const upcomingBookings = state.bookings
    .filter(
      (b) =>
        b.status === 'Upcoming' &&
        (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
    )
    .sort((a, b) => new Date(a.slotStartISO).getTime() - new Date(b.slotStartISO).getTime());

  const completedBookings = state.bookings.filter(
    (b) =>
      b.status === 'Completed' &&
      (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
  );

  const myOffers = state.offers.filter((o) => o.mentorId === activeMember.id);

  const recommendedSkills = state.offers
    .filter((o) => o.isActive && o.mentorId !== activeMember.id && getAvailableSlots(o).length > 0)
    .slice(0, 3);

  const popularMentors = state.members
    .filter((m) => m.id !== activeMember.id)
    .slice(0, 3);

  const recentTransactions = getMemberTransactions(state.transactions, activeMember.id).slice(
    0,
    4
  );

  return (
    <div className="space-y-8">
      {/* Greeting + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
            {getTimeGreeting(activeMember.name)}
          </h2>
          <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
            {activeMember.role} · {activeMember.department}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('marketplace')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#121521] hover:border-[#5146E5]/40 text-sm font-medium text-[#171923] dark:text-[#F1F5F9] transition-colors whitespace-nowrap"
          >
            <Store className="w-4 h-4 text-[#5146E5] dark:text-[#A5B4FC]" />
            <span>Explore Marketplace</span>
          </button>
          <button
            type="button"
            onClick={onOpenCreateOffer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create Skill Offer</span>
          </button>
        </div>
      </div>

      {/* 4 KPI StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Available Credits"
          value={activeCredits}
          sublabel="Spendable in Marketplace"
          icon={Coins}
          accent="indigo"
          onClick={() => onNavigateTab('wallet')}
        />
        <StatCard
          label="Active Bookings"
          value={upcomingBookings.length}
          sublabel="Upcoming learning & teaching"
          icon={Calendar}
          accent="blue"
          onClick={() => onNavigateTab('sessions')}
        />
        <StatCard
          label="Sessions Completed"
          value={completedBookings.length}
          sublabel="Verified peer exchanges"
          icon={CheckCircle2}
          accent="green"
          onClick={() => onNavigateTab('sessions')}
        />
        <StatCard
          label="Skills Offered"
          value={myOffers.length}
          sublabel="Published on Mentor Desk"
          icon={Briefcase}
          accent="neutral"
          onClick={() => onNavigateTab('mentor')}
        />
      </div>

      {/* Upcoming Sessions + Recent Wallet Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
              Upcoming Sessions
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('sessions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
            >
              <span>All sessions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingBookings.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No upcoming sessions scheduled"
              description="Book a 1:1 session in the Marketplace or open slots on your Mentor Desk."
              actionLabel="Browse Marketplace"
              onAction={() => onNavigateTab('marketplace')}
            />
          ) : (
            <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl divide-y divide-[#E8EAF0] dark:divide-[#23283B]">
              {upcomingBookings.slice(0, 4).map((booking) => {
                const isMentor = booking.mentorId === activeMember.id;
                const counterpartId = isMentor ? booking.learnerId : booking.mentorId;
                const counterpart = state.members.find((m) => m.id === counterpartId);
                return (
                  <div
                    key={booking.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        src={counterpart?.avatarUrl}
                        name={counterpart?.name || 'Member'}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                          {booking.skillTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[#737B8C] dark:text-[#94A3B8] truncate tabular-nums">
                          {isMentor ? 'Teaching' : 'Learning from'} {counterpart?.name} ·{' '}
                          {formatSlotDateTime(booking.slotStartISO, booking.slotEndISO)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                        {booking.id}
                      </span>
                      <StatusBadge status={booking.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
              Recent Wallet Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Full ledger</span>
            </button>
          </div>
          <TransactionTable transactions={recentTransactions} compact />
        </section>
      </div>

      {/* Recommended Skills */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
              Recommended Skills
            </h3>
            <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
              Open slots matched for {activeMember.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('marketplace')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
          >
            <span>Explore all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {recommendedSkills.map((offer) => (
            <SkillCard
              key={offer.id}
              offer={offer}
              mentor={state.members.find((m) => m.id === offer.mentorId)}
              onSelect={onSelectOffer}
            />
          ))}
        </div>
      </section>

      {/* Popular Mentors */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
            Popular Mentors
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('leaderboard')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
          >
            <span>Leaderboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {popularMentors.map((mentor) => {
            const stats = getMentorStats(
              mentor.id,
              state.offers,
              state.bookings,
              state.transactions
            );
            return (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                sessionsTaught={stats.sessionsTaught}
                avgRating={stats.avgRating}
                offerCount={stats.offerCount}
                onExplore={() => onNavigateTab('marketplace')}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};
