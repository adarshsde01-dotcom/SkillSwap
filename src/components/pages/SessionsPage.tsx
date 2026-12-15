import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Star } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { Booking, BookingStatus } from '../../types';
import { calculateCancellationRefund } from '../../utils/skillswapEngine';
import { SessionCard } from '../SessionCard';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface SessionsPageProps {
  onExploreMarketplace: () => void;
}

type SessionTab = 'All' | BookingStatus;
const TABS: SessionTab[] = ['All', 'Upcoming', 'Completed', 'Cancelled'];

export const SessionsPage: React.FC<SessionsPageProps> = ({ onExploreMarketplace }) => {
  const { state, activeMember, cancelBooking, rateBooking, pushToast } = useSkillSwap();
  const [activeTab, setActiveTab] = useState<SessionTab>('All');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [rateTarget, setRateTarget] = useState<Booking | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id || b.mentorId === activeMember.id)
      .sort((a, b) => new Date(b.slotStartISO).getTime() - new Date(a.slotStartISO).getTime());
  }, [state.bookings, activeMember.id]);

  const filteredBookings = useMemo(() => {
    if (activeTab === 'All') return myBookings;
    return myBookings.filter((b) => b.status === activeTab);
  }, [myBookings, activeTab]);

  const counts = useMemo(() => {
    return {
      All: myBookings.length,
      Upcoming: myBookings.filter((b) => b.status === 'Upcoming').length,
      Completed: myBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: myBookings.filter((b) => b.status === 'Cancelled').length,
    };
  }, [myBookings]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const roleInitiator = cancelTarget.mentorId === activeMember.id ? 'mentor' : 'learner';
    const res = cancelBooking(cancelTarget.id, roleInitiator);
    pushToast({
      type: res.ok ? 'success' : 'error',
      title: res.ok ? 'Session cancelled' : 'Cancellation failed',
      message: res.message,
    });
    setCancelTarget(null);
  };

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rateTarget) return;
    const res = rateBooking(rateTarget.id, ratingValue, reviewComment);
    pushToast({
      type: res.ok ? 'success' : 'error',
      title: res.ok ? 'Rating submitted' : 'Unable to rate',
      message: res.message,
    });
    if (res.ok) {
      setRateTarget(null);
      setRatingValue(5);
      setReviewComment('');
    }
  };

  const cancelRefundInfo = cancelTarget
    ? calculateCancellationRefund(
        cancelTarget.creditCost,
        cancelTarget.slotStartISO,
        cancelTarget.mentorId === activeMember.id ? 'mentor' : 'learner'
      )
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
          My Sessions
        </h2>
        <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
          Track bookings, enforce the 2-hour cancellation refund policy, and rate completed mentorships.
        </p>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] overflow-x-auto max-w-full">
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#5146E5] text-white'
                  : 'text-[#737B8C] dark:text-[#94A3B8] hover:text-[#171923] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-white/85' : 'text-[#737B8C] dark:text-[#94A3B8]'
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Session List */}
      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title={`No ${activeTab === 'All' ? '' : activeTab.toLowerCase() + ' '}sessions`}
          description="Explore available peer mentors in the Skill Marketplace to book your next 1:1 session."
          actionLabel="Explore Marketplace"
          onAction={onExploreMarketplace}
        />
      ) : (
        <div className="space-y-3.5">
          {filteredBookings.map((booking) => {
            const isLearner = booking.learnerId === activeMember.id;
            const counterpartId = isLearner ? booking.mentorId : booking.learnerId;
            const counterpart = state.members.find((m) => m.id === counterpartId);

            return (
              <SessionCard
                key={booking.id}
                booking={booking}
                counterpart={counterpart}
                roleLabel={isLearner ? 'Mentor' : 'Learner'}
                onCancel={
                  booking.status === 'Upcoming' ? (b) => setCancelTarget(b) : undefined
                }
                onRate={
                  booking.status === 'Completed' && isLearner && booking.rating === undefined
                    ? (b) => {
                        setRateTarget(b);
                        setRatingValue(5);
                        setReviewComment('');
                      }
                    : undefined
                }
              />
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog (2-hour refund rule check) */}
      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Scheduled Session?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.skillTitle}" (${cancelTarget.id})?`
            : ''
        }
        note={
          cancelTarget && cancelRefundInfo
            ? cancelTarget.mentorId === activeMember.id
              ? `As mentor, cancelling refunds ${cancelTarget.creditCost} credits to the learner immediately.`
              : cancelRefundInfo.eligibleForFull
              ? `Eligible for full refund: Session starts in ${cancelRefundInfo.hoursRemaining} hours (≥ 2 hours). ${cancelRefundInfo.refundAmount} credits will return to your wallet.`
              : `Late cancellation policy: Session starts in ${Math.max(
                  0,
                  cancelRefundInfo.hoursRemaining
                )} hours (< 2 hours). Cancelling now issues a 50% refund rounded down: ${cancelRefundInfo.refundAmount} ${
                  cancelRefundInfo.refundAmount === 1 ? 'credit' : 'credits'
                } will return to your wallet.`
            : undefined
        }
        confirmLabel="Cancel Session"
        cancelLabel="Keep Session"
        variant="danger"
      />

      {/* Rating Modal */}
      <Modal
        isOpen={Boolean(rateTarget)}
        onClose={() => setRateTarget(null)}
        title="Rate Completed Session"
        subtitle={rateTarget ? `${rateTarget.skillTitle} · ${rateTarget.id}` : ''}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmitRating} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-2">
              Session Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingValue(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] hover:border-amber-400 transition-colors"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= ratingValue
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#737B8C] dark:text-[#64748B]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                {ratingValue} / 5
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Feedback Note (Optional)
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="What was most helpful in this session?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] focus:border-[#5146E5]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setRateTarget(null)}
              className="px-4 py-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium text-[#171923] dark:text-[#F1F5F9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold"
            >
              Submit Rating
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
