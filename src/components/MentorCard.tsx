import React from 'react';
import { Star, ArrowRight } from 'lucide-react';
import { Member } from '../types';
import { Avatar } from './ui/Avatar';

interface MentorCardProps {
  mentor: Member;
  sessionsTaught: number;
  avgRating: number;
  offerCount: number;
  onExplore?: () => void;
}

export const MentorCard: React.FC<MentorCardProps> = ({
  mentor,
  sessionsTaught,
  avgRating,
  offerCount,
  onExplore,
}) => {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 flex flex-col justify-between transition-all duration-150 hover:border-[#5146E5]/40 dark:hover:border-[#635BFF]/50">
      <div>
        <div className="flex items-center gap-3.5">
          <Avatar src={mentor.avatarUrl} name={mentor.name} size="lg" />
          <div className="min-w-0">
            <h3 className="font-display text-[15px] font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
              {mentor.name}
            </h3>
            <p className="text-xs text-[#737B8C] dark:text-[#94A3B8] truncate">{mentor.role}</p>
          </div>
        </div>

        <p className="mt-3.5 text-sm text-[#737B8C] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
          {mentor.bio}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
          <span className="inline-flex items-center gap-1 font-semibold text-[#171923] dark:text-[#F1F5F9]">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            {avgRating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{sessionsTaught} taught</span>
          <span aria-hidden="true">·</span>
          <span>{offerCount} offers</span>
        </div>

        {onExplore && (
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Skills</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
