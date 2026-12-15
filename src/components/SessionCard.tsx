import React from 'react';
import { Calendar, Coins, Star } from 'lucide-react';
import { Booking, Member } from '../types';
import {
  calculateCancellationRefund,
  formatSlotDateTime,
  isRefundEligible,
} from '../utils/skillswapEngine';
import { Avatar } from './ui/Avatar';
import { StatusBadge } from './ui/StatusBadge';

interface SessionCardProps {
  booking: Booking;
  counterpart?: Member;
  roleLabel: 'Mentor' | 'Learner';
  onCancel?: (booking: Booking) => void;
  onRate?: (booking: Booking) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  booking,
  counterpart,
  roleLabel,
  onCancel,
  onRate,
}) => {
  const { eligible, hoursRemaining } = isRefundEligible(booking.slotStartISO);
  const lateRefundPreview = calculateCancellationRefund(
    booking.creditCost,
    booking.slotStartISO,
    roleLabel === 'Learner' ? 'mentor' : 'learner'
  );

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        <Avatar src={counterpart?.avatarUrl} name={counterpart?.name || 'Member'} size="md" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#737B8C] dark:text-[#94A3B8]">
            <span className="font-mono font-semibold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
              {booking.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{booking.category}</span>
            <span aria-hidden="true">·</span>
            <span>
              {roleLabel}: <strong className="font-medium text-[#171923] dark:text-[#F1F5F9]">{counterpart?.name || 'Member'}</strong>
            </span>
          </div>

          <h3 className="mt-1 font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
            {booking.skillTitle}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {formatSlotDateTime(booking.slotStartISO, booking.slotEndISO)}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#171923] dark:text-[#F1F5F9]">
              <Coins className="w-3.5 h-3.5 text-[#5146E5] dark:text-[#A5B4FC]" aria-hidden="true" />
              {booking.creditCost} credits
            </span>
          </div>

          {booking.status === 'Cancelled' && (
            <p className="mt-2 text-xs text-[#737B8C] dark:text-[#94A3B8]">
              {booking.refundAmount && booking.refundAmount > 0
                ? booking.refundAmount === booking.creditCost
                  ? `Full refund of ${booking.refundAmount} ${booking.refundAmount === 1 ? 'credit' : 'credits'} issued to wallet.`
                  : `50% partial refund of ${booking.refundAmount} ${booking.refundAmount === 1 ? 'credit' : 'credits'} issued to wallet (< 2h policy).`
                : 'Cancelled within 2 hours of start time — 0 credits refunded (50% rounded down).'}
            </p>
          )}

          {booking.status === 'Upcoming' && onCancel && (
            <p className="mt-2 text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
              {roleLabel === 'Learner'
                ? `Mentor cancellation refunds full ${booking.creditCost} credits to the learner.`
                : eligible
                ? `Eligible for full ${booking.creditCost}-credit refund (${hoursRemaining}h before start).`
                : `Starts in ${Math.max(0, hoursRemaining)}h — cancelling now refunds ${lateRefundPreview.refundAmount} ${lateRefundPreview.refundAmount === 1 ? 'credit' : 'credits'} (50% rounded down).`}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0 md:justify-end">
        <StatusBadge status={booking.status} />

        {booking.status === 'Upcoming' && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(booking)}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E5484D]/30 text-[#E5484D] hover:bg-[#E5484D]/8 transition-colors whitespace-nowrap shrink-0"
          >
            Cancel Session
          </button>
        )}

        {booking.status === 'Completed' && roleLabel === 'Mentor' && (
          <>
            {booking.rating !== undefined ? (
              <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-xs font-medium text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>Rated {booking.rating}/5</span>
              </div>
            ) : (
              onRate && (
                <button
                  type="button"
                  onClick={() => onRate(booking)}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#5146E5] hover:bg-[#4338CA] text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Rate Mentor
                </button>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
};
