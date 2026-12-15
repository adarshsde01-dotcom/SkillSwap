import React, { useEffect, useMemo, useState } from 'react';
import { Store } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { ExperienceLevel, SkillCategory, SkillOffer } from '../../types';
import { getAvailableSlots, getOfferRating } from '../../utils/skillswapEngine';
import { SkillCard } from '../SkillCard';
import { EmptyState } from '../ui/EmptyState';
import { FilterDropdown } from '../ui/FilterDropdown';
import { SearchBar } from '../ui/SearchBar';

interface MarketplacePageProps {
  initialCategory?: SkillCategory | 'All';
  onSelectOffer: (offer: SkillOffer) => void;
}

const CATEGORIES: (SkillCategory | 'All')[] = [
  'All',
  'Engineering',
  'Design',
  'Data & AI',
  'Product & Career',
  'Languages',
];

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  initialCategory = 'All',
  onSelectOffer,
}) => {
  const { state, activeMember } = useSkillSwap();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<SkillCategory | 'All'>(initialCategory);
  const [level, setLevel] = useState<ExperienceLevel | 'All'>('All');
  const [sortBy, setSortBy] = useState<'rating' | 'credits_asc' | 'credits_desc' | 'slots'>('rating');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      if (!offer.isActive) return false;
      if (category !== 'All' && offer.category !== category) return false;
      if (level !== 'All' && offer.level !== level) return false;

      if (query) {
        const mentor = state.members.find((m) => m.id === offer.mentorId);
        const matches =
          offer.title.toLowerCase().includes(query) ||
          offer.description.toLowerCase().includes(query) ||
          offer.category.toLowerCase().includes(query) ||
          (mentor?.name.toLowerCase().includes(query) ?? false);
        if (!matches) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'credits_asc') return a.creditCost - b.creditCost;
      if (sortBy === 'credits_desc') return b.creditCost - a.creditCost;
      if (sortBy === 'slots') return getAvailableSlots(b).length - getAvailableSlots(a).length;
      return getOfferRating(b) - getOfferRating(a);
    });
  }, [state.offers, state.members, search, category, level, sortBy]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
          Skill Marketplace
        </h2>
        <p className="mt-1 text-sm text-[#737B8C] dark:text-[#94A3B8]">
          Book 1:1 sessions with peer mentors using your time credits.
        </p>
      </div>

      {/* Search & Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search skills, topics, or mentors..."
            className="flex-1"
          />
          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <FilterDropdown
              label="Skill Level"
              value={level}
              onChange={(val) => setLevel(val as ExperienceLevel | 'All')}
              options={[
                { label: 'All Levels', value: 'All' },
                { label: 'Beginner', value: 'Beginner' },
                { label: 'Intermediate', value: 'Intermediate' },
                { label: 'Advanced', value: 'Advanced' },
              ]}
              className="w-full sm:w-40"
            />
            <FilterDropdown
              label="Sort Offers"
              value={sortBy}
              onChange={(val) =>
                setSortBy(val as 'rating' | 'credits_asc' | 'credits_desc' | 'slots')
              }
              options={[
                { label: 'Highest Rated', value: 'rating' },
                { label: 'Lowest Credits', value: 'credits_asc' },
                { label: 'Highest Credits', value: 'credits_desc' },
                { label: 'Most Slots Open', value: 'slots' },
              ]}
              className="w-full sm:w-44"
            />
          </div>
        </div>

        {/* Category Filter Chips (interactive filter buttons) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#5146E5] border-[#5146E5] text-white'
                    : 'bg-[#FFFFFF] dark:bg-[#121521] border-[#E8EAF0] dark:border-[#23283B] text-[#737B8C] dark:text-[#94A3B8] hover:text-[#171923] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-xs text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
        <span>
          Showing <strong className="text-[#171923] dark:text-[#F1F5F9]">{filteredOffers.length}</strong>{' '}
          {filteredOffers.length === 1 ? 'skill offer' : 'skill offers'}
        </span>
        {(search || category !== 'All' || level !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
            }}
            className="font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredOffers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No matching skill offers"
          description="Try clearing your search query or switching to another skill category."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setCategory('All');
            setLevel('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => (
            <SkillCard
              key={offer.id}
              offer={offer}
              mentor={state.members.find((m) => m.id === offer.mentorId)}
              isOwnOffer={offer.mentorId === activeMember.id}
              onSelect={onSelectOffer}
            />
          ))}
        </div>
      )}
    </div>
  );
};
