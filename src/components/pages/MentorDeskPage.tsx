import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CalendarPlus,
  CheckCircle2,
  Coins,
  Plus,
  Star,
} from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { Booking, SkillOffer } from '../../types';
import {
  formatSlotDateTime,
  getAvailableSlots,
  getOfferRating,
} from '../../utils/skillswapEngine';
import { Avatar } from '../ui/Avatar';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';

interface MentorDeskPageProps {
  onOpenCreateOffer: () => void;
}

export const MentorDeskPage: React.FC<MentorDeskPageProps> = ({ onOpenCreateOffer }) => {
  const {
    state,
    activeMember,
    completeBooking,
    cancelBooking,
    toggleOfferStatus,
    addSlotToOffer,
    pushToast,
  } = useSkillSwap();

  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [slotOfferTarget, setSlotOfferTarget] = useState<SkillOffer | null>(null);
  const [newSlotValue, setNewSlotValue] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:00`;
  });

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const incomingBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === activeMember.id && b.status === 'Upcoming')
        .sort((a, b) => new Date(a.slotStartISO).getTime() - new Date(b.slotStartISO).getTime()),
    [state.bookings, activeMember.id]
  );

  const completedMentorSessions = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === activeMember.id && b.status === 'Completed')
        .sort((a, b) => new Date(b.slotStartISO).getTime() - new Date(a.slotStartISO).getTime()),
    [state.bookings, activeMember.id]
  );

  const handleCompleteSession = (booking: Booking) => {
    const res = completeBooking(booking.id);
    pushToast({
      type: res.ok ? 'success' : 'error',
      title: res.ok ? 'Credits settled' : 'Action failed',
      message: res.message,
    });
  };

  const handleConfirmMentorCancel = () => {
    if (!cancelTarget) return;
    const res = cancelBooking(cancelTarget.id, 'mentor');
    pushToast({
      type: res.ok ? 'success' : 'error',
      title: res.ok ? 'Booking cancelled' : 'Cancellation failed',
      message: res.message,
    });
    setCancelTarget(null);
  };

  const handleAddSlotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotOfferTarget || !newSlotValue) return;
    const start = new Date(newSlotValue);
    if (isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + slotOfferTarget.durationMinutes * 60 * 1000);
    const res = addSlotToOffer(slotOfferTarget.id, start.toISOString(), end.toISOString());
    pushToast({
      type: res.ok ? 'success' : 'error',
      title: res.ok ? 'Slot added' : 'Invalid slot',
      message: res.message,
    });
    if (res.ok) setSlotOfferTarget(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
            Mentor Desk
          </h2>
          <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
            Manage your skill offers, open time slots, and incoming learner bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateOffer}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Offer</span>
        </button>
      </div>

      {/* Incoming Bookings Table */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
            Incoming & Upcoming Sessions ({incomingBookings.length})
          </h3>
        </div>

        {incomingBookings.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No incoming learner bookings"
            description="When students reserve a slot on one of your active skill offers, it will appear here."
          />
        ) : (
          <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC]/70 dark:bg-[#191D2D]/60 text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
                    <th className="py-3 px-4 whitespace-nowrap">Booking</th>
                    <th className="py-3 px-4 whitespace-nowrap">Learner</th>
                    <th className="py-3 px-4 whitespace-nowrap">Skill & Schedule</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Payout</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAF0] dark:divide-[#23283B] text-sm">
                  {incomingBookings.map((booking) => {
                    const learner = state.members.find((m) => m.id === booking.learnerId);
                    const hasStarted = Date.now() >= new Date(booking.slotStartISO).getTime();
                    return (
                      <tr key={booking.id}>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-mono text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                            {booking.id}
                          </span>
                          <div className="mt-1">
                            <StatusBadge status={booking.status} />
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              src={learner?.avatarUrl}
                              name={learner?.name || 'Learner'}
                              size="sm"
                            />
                            <div>
                              <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9]">
                                {learner?.name}
                              </p>
                              <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
                                {learner?.department}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 min-w-[220px]">
                          <p className="font-medium text-[#171923] dark:text-[#F1F5F9]">
                            {booking.skillTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                            {formatSlotDateTime(booking.slotStartISO, booking.slotEndISO)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono font-semibold text-[#16A36A] dark:text-[#4ADE80] tabular-nums">
                          +{booking.creditCost} cr
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={!hasStarted}
                              title={
                                hasStarted
                                  ? 'Mark session completed and earn credits'
                                  : 'Session cannot be completed before its scheduled start time'
                              }
                              onClick={() => handleCompleteSession(booking)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A36A] hover:bg-[#15803D] disabled:opacity-45 disabled:pointer-events-none text-white text-xs font-medium transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{hasStarted ? 'Mark Completed' : 'Not Started'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              className="px-3 py-1.5 rounded-lg border border-[#E5484D]/30 text-[#E5484D] hover:bg-[#E5484D]/8 text-xs font-medium transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* My Skill Offers */}
      <section className="space-y-3.5">
        <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
          My Skill Offers ({myOffers.length})
        </h3>

        {myOffers.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="You haven't published any skill offers yet"
            description="Create your first offer to share expertise and earn time credits."
            actionLabel="Create New Offer"
            onAction={onOpenCreateOffer}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myOffers.map((offer) => {
              const openSlots = getAvailableSlots(offer);
              const rating = getOfferRating(offer);
              return (
                <div
                  key={offer.id}
                  className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
                        {offer.category} · {offer.level} · {offer.durationMinutes}m
                      </span>
                      <StatusBadge status={offer.isActive ? 'Active' : 'Paused'} />
                    </div>
                    <h4 className="mt-2 font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
                      {offer.title}
                    </h4>
                    <p className="mt-1.5 text-sm text-[#737B8C] dark:text-[#94A3B8] line-clamp-2">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#171923] dark:text-[#F1F5F9]">
                        <Coins className="w-3.5 h-3.5 text-[#5146E5] dark:text-[#A5B4FC]" />
                        {offer.creditCost} cr
                      </span>
                      <span>·</span>
                      <span>{openSlots.length} open slots</span>
                      {offer.ratingCount > 0 && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {rating.toFixed(1)}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSlotOfferTarget(offer)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] hover:border-[#5146E5]/50 text-xs font-medium text-[#171923] dark:text-[#F1F5F9]"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-[#5146E5] dark:text-[#A5B4FC]" />
                        <span>Add Slot</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleOfferStatus(offer.id);
                          pushToast({
                            type: 'info',
                            title: offer.isActive ? 'Offer paused' : 'Offer activated',
                            message: offer.title,
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] hover:bg-[#F7F8FC] dark:hover:bg-[#191D2D] text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]"
                      >
                        {offer.isActive ? 'Pause' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed Teaching History */}
      {completedMentorSessions.length > 0 && (
        <section className="space-y-3.5">
          <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9]">
            Completed Teaching Sessions ({completedMentorSessions.length})
          </h3>
          <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl divide-y divide-[#E8EAF0] dark:divide-[#23283B]">
            {completedMentorSessions.map((session) => {
              const learner = state.members.find((m) => m.id === session.learnerId);
              return (
                <div
                  key={session.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                      <span className="font-mono font-semibold text-[#171923] dark:text-[#F1F5F9]">
                        {session.id}
                      </span>
                      <span>·</span>
                      <span>Learner: {learner?.name}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                      {session.skillTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {session.rating && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {session.rating}/5
                      </span>
                    )}
                    <span className="font-mono text-xs font-semibold text-[#16A36A] dark:text-[#4ADE80] tabular-nums">
                      +{session.creditCost} cr earned
                    </span>
                    <StatusBadge status="Completed" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mentor Cancel Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmMentorCancel}
        title="Cancel Incoming Session?"
        description={
          cancelTarget
            ? `Cancel ${cancelTarget.id} (${cancelTarget.skillTitle})?`
            : ''
        }
        note={
          cancelTarget
            ? `Cancelling as mentor will automatically issue a full ${cancelTarget.creditCost}-credit refund to the learner.`
            : undefined
        }
        confirmLabel="Cancel & Refund Learner"
        cancelLabel="Keep Session"
        variant="danger"
      />

      {/* Quick Add Slot Modal */}
      <Modal
        isOpen={Boolean(slotOfferTarget)}
        onClose={() => setSlotOfferTarget(null)}
        title="Add Availability Slot"
        subtitle={slotOfferTarget?.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddSlotSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="add-slot-dt"
              className="block text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8] mb-1.5"
            >
              Session Start Date & Time ({slotOfferTarget?.durationMinutes} min duration)
            </label>
            <input
              id="add-slot-dt"
              type="datetime-local"
              value={newSlotValue}
              onChange={(e) => setNewSlotValue(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setSlotOfferTarget(null)}
              className="px-4 py-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold"
            >
              Save Slot
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
