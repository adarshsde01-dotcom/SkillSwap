import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SkillOffer } from '../types';
import {
  checkSlotOverlap,
  formatSlotDateTime,
  getActiveLearnerBookingsCount,
  getAvailableSlots,
  getOfferRating,
  MAX_ACTIVE_BOOKINGS,
} from '../utils/skillswapEngine';
import { Avatar } from './ui/Avatar';
import { Modal } from './ui/Modal';
import { StatusBadge } from './ui/StatusBadge';

interface SkillDetailModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
  onBookedNavigate?: () => void;
}

export const SkillDetailModal: React.FC<SkillDetailModalProps> = ({
  offer,
  onClose,
  onBookedNavigate,
}) => {
  const { state, activeMember, activeCredits, bookSession, pushToast } = useSkillSwap();
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const availableSlots = offer ? getAvailableSlots(offer) : [];

  useEffect(() => {
    if (offer) {
      const openSlots = getAvailableSlots(offer);
      setSelectedSlotId(openSlots[0]?.id || '');
      setValidationError('');
    }
  }, [offer]);

  if (!offer) return null;

  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const isOwnOffer = offer.mentorId === activeMember.id;
  const isFullyBooked = availableSlots.length === 0;
  const rating = getOfferRating(offer);
  const hasEnoughCredits = activeCredits >= offer.creditCost;
  const activeLearnerBookingsCount = getActiveLearnerBookingsCount(state.bookings, activeMember.id);
  const atBookingLimit = activeLearnerBookingsCount >= MAX_ACTIVE_BOOKINGS;

  const selectedSlot = availableSlots.find((s) => s.id === selectedSlotId);
  const slotConflict = selectedSlot
    ? checkSlotOverlap(state.bookings, activeMember.id, selectedSlot.startISO, selectedSlot.endISO)
    : null;

  const handleBook = () => {
    if (!selectedSlotId) {
      setValidationError('Please select an available time slot.');
      return;
    }

    const result = bookSession(offer.id, selectedSlotId);
    if (!result.ok) {
      setValidationError(result.message);
      pushToast({
        type: 'error',
        title: 'Booking blocked',
        message: result.message,
      });
      return;
    }

    pushToast({
      type: 'success',
      title: `Session booked (${result.bookingId})`,
      message: result.message,
    });
    onClose();
    if (onBookedNavigate) onBookedNavigate();
  };

  return (
    <Modal
      isOpen={Boolean(offer)}
      onClose={onClose}
      title={offer.title}
      subtitle={`${offer.category} · ${offer.level} · ${offer.durationMinutes} min`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Mentor Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B]">
          <div className="flex items-center gap-3">
            <Avatar src={mentor?.avatarUrl} name={mentor?.name || 'Mentor'} size="md" />
            <div>
              <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                {mentor?.name}
                {isOwnOffer ? ' (Your Offer)' : ''}
              </p>
              <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">{mentor?.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#171923] dark:text-[#F1F5F9]">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {offer.ratingCount > 0 ? `${rating.toFixed(1)} (${offer.ratingCount})` : 'New offer'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5146E5]/10 dark:bg-[#635BFF]/20 text-[#5146E5] dark:text-[#A5B4FC] font-semibold">
              <Coins className="w-3.5 h-3.5" />
              {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
            </span>
          </div>
        </div>

        {/* Description & Outcomes */}
        <div className="space-y-3">
          <p className="text-sm text-[#171923] dark:text-[#F1F5F9] leading-relaxed">
            {offer.description}
          </p>
          {offer.outcomes.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
                What you will cover
              </p>
              <ul className="space-y-1.5">
                {offer.outcomes.map((outcome, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-[#171923] dark:text-[#F1F5F9]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Available Time Slots */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
              Select an Available Time Slot
            </p>
            {isFullyBooked && <StatusBadge status="Fully Booked" />}
          </div>

          {isFullyBooked ? (
            <div className="p-4 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC] dark:bg-[#191D2D] text-sm text-[#737B8C] dark:text-[#94A3B8]">
              All scheduled time slots for this skill offer are currently booked. Check back later
              or explore similar offers in {offer.category}.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availableSlots.map((slot) => {
                const isSelected = slot.id === selectedSlotId;
                const overlap = checkSlotOverlap(
                  state.bookings,
                  activeMember.id,
                  slot.startISO,
                  slot.endISO
                );

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setValidationError('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#5146E5] bg-[#5146E5]/8 dark:bg-[#635BFF]/15'
                        : 'border-[#E8EAF0] dark:border-[#23283B] hover:border-[#737B8C]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#5146E5] dark:text-[#A5B4FC]" />
                        {formatSlotDateTime(slot.startISO, slot.endISO)}
                      </span>
                    </div>
                    {overlap ? (
                      <p className="mt-1 text-[11px] text-[#E5484D] font-medium truncate">
                        Conflicts with {overlap.skillTitle}
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-[#16A36A] dark:text-[#4ADE80] font-medium">
                        No schedule conflict
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Validation / Policy Notices */}
        {isOwnOffer && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-xs text-[#737B8C] dark:text-[#94A3B8]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#3878F6]" />
            <span>
              You are viewing your own skill offer as <strong>{activeMember.name}</strong>. Switch
              members in the top bar or manage slots in Mentor Desk.
            </span>
          </div>
        )}

        {!isOwnOffer && !isFullyBooked && atBookingLimit && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#E5484D]/8 border border-[#E5484D]/25 text-xs text-[#E5484D]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Maximum active booking limit reached ({activeLearnerBookingsCount}/{MAX_ACTIVE_BOOKINGS}{' '}
              upcoming bookings). Complete or cancel an existing session in My Sessions before booking
              another.
            </span>
          </div>
        )}

        {!isOwnOffer && !isFullyBooked && !hasEnoughCredits && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#E5484D]/8 border border-[#E5484D]/25 text-xs text-[#E5484D]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Insufficient credits. You have <strong>{activeCredits}</strong> credits, but this
              session requires <strong>{offer.creditCost}</strong> credits.
            </span>
          </div>
        )}

        {!isOwnOffer && slotConflict && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#E5484D]/8 border border-[#E5484D]/25 text-xs text-[#E5484D]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Selected slot overlaps with your existing session{' '}
              <strong>{slotConflict.skillTitle}</strong> ({slotConflict.id}). Choose another slot.
            </span>
          </div>
        )}

        {validationError && (
          <p className="text-xs font-medium text-[#E5484D]">{validationError}</p>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#737B8C] dark:text-[#94A3B8]">
            <ShieldCheck className="w-4 h-4 text-[#16A36A] shrink-0" />
            <span>
              Balance: <strong className="text-[#171923] dark:text-[#F1F5F9] tabular-nums">{activeCredits} cr</strong> · Active: <strong className="text-[#171923] dark:text-[#F1F5F9] tabular-nums">{activeLearnerBookingsCount}/{MAX_ACTIVE_BOOKINGS}</strong> · 2h+ full / &lt;2h 50% refund
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium text-[#171923] dark:text-[#F1F5F9] hover:bg-[#F7F8FC] dark:hover:bg-[#191D2D] transition-colors whitespace-nowrap"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isOwnOffer || isFullyBooked || atBookingLimit || !hasEnoughCredits || Boolean(slotConflict)}
              onClick={handleBook}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] disabled:opacity-45 disabled:pointer-events-none text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Clock className="w-4 h-4" />
              <span>
                {isFullyBooked
                  ? 'Fully Booked'
                  : atBookingLimit
                  ? `Limit (${MAX_ACTIVE_BOOKINGS}/${MAX_ACTIVE_BOOKINGS})`
                  : `Book Session (${offer.creditCost} cr)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
