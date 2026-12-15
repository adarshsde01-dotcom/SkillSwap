import React, { useMemo } from 'react';
import { Award, Star, Trophy } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { getMentorStats } from '../../utils/skillswapEngine';
import { Avatar } from '../ui/Avatar';

export const LeaderboardPage: React.FC = () => {
  const { state, activeMember } = useSkillSwap();

  const rankedMentors = useMemo(() => {
    return state.members
      .map((member) => {
        const stats = getMentorStats(
          member.id,
          state.offers,
          state.bookings,
          state.transactions
        );
        return {
          member,
          ...stats,
        };
      })
      .sort((a, b) => {
        if (b.sessionsTaught !== a.sessionsTaught) return b.sessionsTaught - a.sessionsTaught;
        if (b.creditsEarned !== a.creditsEarned) return b.creditsEarned - a.creditsEarned;
        return b.avgRating - a.avgRating;
      });
  }, [state.members, state.offers, state.bookings, state.transactions]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
          Community Leaderboard
        </h2>
        <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
          Live peer mentor standings computed from completed sessions, credits earned, and verified ratings.
        </p>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {rankedMentors.slice(0, 3).map((entry, idx) => {
          const isMe = entry.member.id === activeMember.id;
          return (
            <div
              key={entry.member.id}
              className={`rounded-xl border p-5 bg-[#FFFFFF] dark:bg-[#121521] ${
                isMe
                  ? 'border-[#5146E5] dark:border-[#635BFF]'
                  : 'border-[#E8EAF0] dark:border-[#23283B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                  {idx === 0 ? <Trophy className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                  Rank #{idx + 1}
                </span>
                {isMe && (
                  <span className="text-[11px] font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                    Active Profile
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <Avatar src={entry.member.avatarUrl} name={entry.member.name} size="lg" />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                    {entry.member.name}
                  </h3>
                  <p className="text-xs text-[#737B8C] dark:text-[#94A3B8] truncate">
                    {entry.member.department}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] grid grid-cols-3 gap-2 text-center tabular-nums">
                <div>
                  <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">Taught</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#171923] dark:text-[#F1F5F9]">
                    {entry.sessionsTaught}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">Earned</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#16A36A] dark:text-[#4ADE80]">
                    +{entry.creditsEarned}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">Rating</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#171923] dark:text-[#F1F5F9] inline-flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {entry.avgRating.toFixed(1)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Standings Table */}
      <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC]/70 dark:bg-[#191D2D]/60 text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
                <th className="py-3 px-4 whitespace-nowrap">Rank</th>
                <th className="py-3 px-4 whitespace-nowrap">Member</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Offers</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Sessions Taught</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Credits Earned</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Avg Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAF0] dark:divide-[#23283B] text-sm">
              {rankedMentors.map((entry, idx) => {
                const isMe = entry.member.id === activeMember.id;
                return (
                  <tr
                    key={entry.member.id}
                    className={
                      isMe ? 'bg-[#5146E5]/[0.04] dark:bg-[#635BFF]/[0.08]' : ''
                    }
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={entry.member.avatarUrl} name={entry.member.name} size="sm" />
                        <div>
                          <p className="font-semibold text-[#171923] dark:text-[#F1F5F9]">
                            {entry.member.name}
                            {isMe ? ' (You)' : ''}
                          </p>
                          <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
                            {entry.member.role}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#171923] dark:text-[#F1F5F9]">
                      {entry.offerCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#171923] dark:text-[#F1F5F9]">
                      {entry.sessionsTaught}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#16A36A] dark:text-[#4ADE80]">
                      +{entry.creditsEarned} cr
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#171923] dark:text-[#F1F5F9]">
                      <span className="inline-flex items-center justify-end gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {entry.avgRating.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
