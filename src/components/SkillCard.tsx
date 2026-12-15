import React from 'react';
import { Clock, Coins, Star, ArrowUpRight } from 'lucide-react';
import { Member, SkillOffer } from '../types';
import { getAvailableSlots, getOfferRating } from '../utils/skillswapEngine';
import { Avatar } from './ui/Avatar';
import { StatusBadge } from './ui/StatusBadge';

interface SkillCardProps {
  offer: SkillOffer;
  mentor?: Member;
  isOwnOffer?: boolean;
  onSelect: (offer: SkillOffer) => void;
}

export const SkillCard: React.FC<SkillCardProps> = ({
  offer,
  mentor,
  isOwnOffer = false,
  onSelect,
}) => {
  const availableSlots = getAvailableSlots(offer);
  const slotCount = availableSlots.length;
  const isFullyBooked = slotCount === 0;
  const rating = getOfferRating(offer);

  return (
    <button
      type="button"
      onClick={() => onSelect(offer)}
      className={`group w-full text-left flex flex-col justify-between rounded-xl border p-5 transition-all duration-150 ${
        isFullyBooked
          ? 'bg-[#F8F9FC]/90 dark:bg-[#121521]/60 border-[#E8EAF0] dark:border-[#23283B] opacity-75 hover:opacity-95'
          : 'bg-[#FFFFFF] dark:bg-[#121521] border-[#E8EAF0] dark:border-[#23283B] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:shadow-sm hover:border-[#5146E5]/50 dark:hover:border-[#635BFF]/60 hover:-translate-y-0.5'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] truncate">
            <span className="text-[#5146E5] dark:text-[#A5B4FC]">{offer.category}</span>
            <span aria-hidden="true">·</span>
            <span>{offer.level}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {offer.durationMinutes}m
            </span>
          </div>
          {isFullyBooked ? (
            <StatusBadge status="Fully Booked" />
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#171923] dark:text-[#F1F5F9] tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {offer.ratingCount > 0 ? rating.toFixed(1) : 'New'}
              {offer.ratingCount > 0 && (
                <span className="text-[#737B8C] dark:text-[#94A3B8]">({offer.ratingCount})</span>
              )}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9] group-hover:text-[#5146E5] dark:group-hover:text-[#A5B4FC] transition-colors line-clamp-2 leading-snug">
          {offer.title}
        </h3>

        <p className="mt-2 text-sm text-[#737B8C] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
          {offer.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar src={mentor?.avatarUrl} name={mentor?.name || 'Mentor'} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
              {mentor?.name || 'SkillSwap Mentor'}
              {isOwnOffer ? ' (You)' : ''}
            </p>
            <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
              {isFullyBooked
                ? '0 slots remaining'
                : `${slotCount} ${slotCount === 1 ? 'slot' : 'slots'} open`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5146E5]/8 dark:bg-[#635BFF]/15 text-[#5146E5] dark:text-[#A5B4FC] text-xs font-semibold tabular-nums">
            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {offer.creditCost} {offer.creditCost === 1 ? 'cr' : 'crs'}
            </span>
          </div>
          {!isFullyBooked && (
            <ArrowUpRight
              className="w-4 h-4 text-[#737B8C] group-hover:text-[#5146E5] dark:group-hover:text-[#A5B4FC] transition-colors"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </button>
  );
};
