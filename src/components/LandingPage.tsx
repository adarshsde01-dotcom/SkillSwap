import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Coins,
  Cpu,
  Globe,
  Layers,
  Menu,
  Moon,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { AppViewMode, useSkillSwap } from '../context/SkillSwapContext';
import { DashboardTab, SkillCategory } from '../types';
import { getMentorStats } from '../utils/skillswapEngine';
import { MentorCard } from './MentorCard';
import { Avatar } from './ui/Avatar';
import { BrandLogo } from './ui/BrandLogo';

interface LandingPageProps {
  onEnterApp: (tab?: DashboardTab, categoryFilter?: SkillCategory | 'All') => void;
  onNavigateAuth: (mode: Extract<AppViewMode, 'signin' | 'signup'>) => void;
}

const CATEGORY_CARDS: {
  category: SkillCategory;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: 'Engineering',
    description: 'React architecture, TypeScript generics, system design & backend APIs.',
    icon: Code2,
  },
  {
    category: 'Design',
    description: 'Figma Auto-Layout, design token systems, typography & critique.',
    icon: Palette,
  },
  {
    category: 'Data & AI',
    description: 'Python data pipelines, exploratory ML, evaluation & analytics.',
    icon: Cpu,
  },
  {
    category: 'Product & Career',
    description: 'Technical case studies, GitHub portfolios & interview framing.',
    icon: Layers,
  },
  {
    category: 'Languages',
    description: 'Technical communication, peer presentation drills & fluency practice.',
    icon: Globe,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onNavigateAuth,
}) => {
  const { state, authUser, theme, toggleTheme } = useSkillSwap();
  const [swapFocus, setSwapFocus] = useState<'teach' | 'learn'>('teach');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const adarsh = state.members.find((m) => m.id === 'mem-adarsh') || state.members[0];
  const ananya = state.members.find((m) => m.id === 'mem-ananya') || state.members[1];
  const featuredMentors = ['mem-ananya', 'mem-kabir', 'mem-priya']
    .map((id) => state.members.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const testimonials = [
    {
      member: state.members.find((m) => m.id === 'mem-kabir') || state.members[2],
      quote:
        'Before SkillSwap, I spent weekends stuck on React state bugs alone. Trading two TypeScript code-review hours for Figma & cloud system sessions saved weeks of trial and error.',
      outcome: 'Completed 6 skill exchanges in 1 semester',
    },
    {
      member: state.members.find((m) => m.id === 'mem-priya') || state.members[3],
      quote:
        'Knowing every session is backed by a transparent credit ledger and a fair 2-hour cancellation policy made scheduling peer mentorship effortless across busy exam weeks.',
      outcome: 'Earned 14 credits mentoring UI architecture',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#0B0D14] text-[#171923] dark:text-[#F1F5F9]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#0B0D14]/95 backdrop-blur-md border-b border-[#E8EAF0] dark:border-[#23283B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0"
            aria-label="SkillSwap Home"
          >
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#737B8C] dark:text-[#94A3B8]">
            <a
              href="#explore"
              className="hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
            >
              Explore Skills
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#mentors"
              className="hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
            >
              Mentors
            </a>
            <a
              href="#about"
              className="hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              title="Adarsh Sharma · Roll No. 2601030110"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-[#5146E5]/[0.07] dark:bg-[#635BFF]/15 border border-[#5146E5]/20 dark:border-[#635BFF]/30 text-[11px] sm:text-xs font-mono font-semibold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline font-sans font-medium text-[#171923] dark:text-[#F1F5F9]">
                Adarsh Sharma ·
              </span>
              <span>Roll No. 2601030110</span>
            </div>

            {authUser ? (
              <button
                type="button"
                onClick={() => onEnterApp('overview')}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('signin')}
                  className="hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium text-[#171923] dark:text-[#F1F5F9] hover:text-[#5146E5] dark:hover:text-[#A5B4FC] transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('signup')}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-medium shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-[#171923] dark:text-[#F1F5F9]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#121521] px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2.5 text-sm font-medium text-[#171923] dark:text-[#F1F5F9]">
              <a href="#explore" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Explore Skills
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1">
                How It Works
              </a>
              <a href="#mentors" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Mentors
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1">
                About
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateAuth('signin');
                }}
                className="py-2.5 px-4 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateAuth('signup');
                }}
                className="py-2.5 px-4 rounded-lg bg-[#5146E5] text-white text-sm font-medium"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[#5146E5] dark:text-[#A5B4FC]">
                Peer-to-Peer Skill Exchange · Built by Adarsh Sharma (Roll No. 2601030110)
              </p>

              <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] leading-[1.08] [text-wrap:balance]">
                Your Skills Have Value. Exchange Them.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#737B8C] dark:text-[#94A3B8] leading-relaxed max-w-xl">
                Learn something new, teach what you know, and grow together through the power of
                time credits. Zero cash fees—just verified peer mentorship.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onEnterApp('marketplace')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm transition-all duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('signin')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] hover:border-[#5146E5]/50 text-[#171923] dark:text-[#F1F5F9] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Sign In / Demo</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E8EAF0] dark:border-[#23283B] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#16A36A]" aria-hidden="true" />
                  Overlap-protected scheduling
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#3878F6]" aria-hidden="true" />
                  2-hour refund guarantee
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#5146E5] dark:text-[#A5B4FC]" aria-hidden="true" />
                  Immutable wallet ledger
                </span>
              </div>
            </div>

            {/* Interactive Knowledge Exchange Visual */}
            <div className="lg:col-span-6">
              <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E8EAF0] dark:border-[#23283B]">
                  <div>
                    <p className="text-xs font-semibold text-[#737B8C] dark:text-[#94A3B8]">
                      Live Exchange Preview
                    </p>
                    <p className="font-display text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                      1:1 Time-Credit Flow
                    </p>
                  </div>
                  <div className="inline-flex p-1 rounded-lg bg-[#F8F9FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B]">
                    <button
                      type="button"
                      onClick={() => setSwapFocus('teach')}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        swapFocus === 'teach'
                          ? 'bg-[#FFFFFF] dark:bg-[#121521] text-[#171923] dark:text-[#F1F5F9] shadow-xs'
                          : 'text-[#737B8C] dark:text-[#94A3B8]'
                      }`}
                    >
                      Teaching
                    </button>
                    <button
                      type="button"
                      onClick={() => setSwapFocus('learn')}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        swapFocus === 'learn'
                          ? 'bg-[#FFFFFF] dark:bg-[#121521] text-[#171923] dark:text-[#F1F5F9] shadow-xs'
                          : 'text-[#737B8C] dark:text-[#94A3B8]'
                      }`}
                    >
                      Learning
                    </button>
                  </div>
                </div>

                {/* Connected Two-Student Diagram */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-11 gap-4 items-center">
                  <div className="sm:col-span-5 rounded-xl bg-[#F8F9FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] p-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={adarsh.avatarUrl} name={adarsh.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                          {adarsh.name}
                        </p>
                        <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
                          {swapFocus === 'teach' ? 'Mentor · React & UI' : 'Learner · Applied ML'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#E8EAF0] dark:border-[#23283B] space-y-1.5">
                      <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9]">
                        {swapFocus === 'teach'
                          ? 'React Component Architecture'
                          : 'Python Data Pipelines'}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                        <span>60 min · Live 1:1</span>
                        <span
                          className={`font-mono font-semibold ${
                            swapFocus === 'teach'
                              ? 'text-[#16A36A] dark:text-[#4ADE80]'
                              : 'text-[#E5484D] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {swapFocus === 'teach' ? '+3 credits' : '-3 credits'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-1 flex sm:flex-col items-center justify-center gap-1.5 py-1">
                    <button
                      type="button"
                      onClick={() => setSwapFocus((f) => (f === 'teach' ? 'learn' : 'teach'))}
                      aria-label="Swap perspective"
                      className="w-9 h-9 rounded-full bg-[#5146E5] text-white flex items-center justify-center hover:bg-[#4338CA] transition-transform active:scale-95 shrink-0"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="sm:col-span-5 rounded-xl bg-[#F8F9FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] p-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={ananya.avatarUrl} name={ananya.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                          {ananya.name}
                        </p>
                        <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
                          {swapFocus === 'teach' ? 'Learner · Frontend' : 'Mentor · Data Science'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#E8EAF0] dark:border-[#23283B] space-y-1.5">
                      <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9]">
                        {swapFocus === 'teach'
                          ? 'Booked Slot · 60 min'
                          : 'Verified 4.9 Rating'}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                        <span className="font-mono">BK-2612-1048</span>
                        <span className="inline-flex items-center gap-1 text-[#16A36A] dark:text-[#4ADE80] font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex flex-wrap items-center justify-between gap-3 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                  <span className="tabular-nums">
                    Active Marketplace Offers:{' '}
                    <strong className="text-[#171923] dark:text-[#F1F5F9]">
                      {state.offers.length}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnterApp('overview')}
                    className="font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open demo workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Platform Statistics Strip */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <p className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
                Active Skill Offers
              </p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                {state.offers.length}
              </p>
              <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                Across 5 skill tracks
              </p>
            </div>
            <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <p className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
                Time-Credit Parity
              </p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                1 : 1
              </p>
              <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                Hour taught = hour earned
              </p>
            </div>
            <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <p className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
                Mentor Quality Score
              </p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                4.9 / 5
              </p>
              <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                Verified learner ratings
              </p>
            </div>
            <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <p className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8]">
                Refund Protection
              </p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#171923] dark:text-[#F1F5F9] tabular-nums">
                2 hrs
              </p>
              <p className="mt-1 text-xs text-[#737B8C] dark:text-[#94A3B8]">
                Full advance cancel refund
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#121521]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] [text-wrap:balance]">
                A balanced time-credit loop built for busy students
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0B0D14] border border-[#E8EAF0] dark:border-[#23283B] p-6">
                <span className="font-mono text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                  01. Teach & Earn
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#171923] dark:text-[#F1F5F9]">
                  Publish a Skill Offer
                </h3>
                <p className="mt-2 text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                  List a focused 45- or 60-minute workshop from your Mentor Desk, define learning
                  outcomes, and open real calendar slots.
                </p>
              </div>

              <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0B0D14] border border-[#E8EAF0] dark:border-[#23283B] p-6">
                <span className="font-mono text-xs font-semibold text-[#3878F6] dark:text-[#93C5FD]">
                  02. Book Without Conflicts
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#171923] dark:text-[#F1F5F9]">
                  Reserve Verified Slots
                </h3>
                <p className="mt-2 text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                  Spend earned credits in the Marketplace. Automated overlap detection blocks double
                  bookings and generates a unique Booking ID.
                </p>
              </div>

              <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0B0D14] border border-[#E8EAF0] dark:border-[#23283B] p-6">
                <span className="font-mono text-xs font-semibold text-[#16A36A] dark:text-[#4ADE80]">
                  03. Settle & Rate
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#171923] dark:text-[#F1F5F9]">
                  Transparent Ledger Integrity
                </h3>
                <p className="mt-2 text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                  Credits transfer upon completion, learners rate completed sessions once, and
                  cancellations 2+ hours early auto-refund in full.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Skill Categories */}
        <section id="explore" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                Skill Directory
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
                Popular Skill Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('marketplace', 'All')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Browse all offers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORY_CARDS.map((item) => {
              const Icon = item.icon;
              const count = state.offers.filter((o) => o.category === item.category).length;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onEnterApp('marketplace', item.category)}
                  className="text-left group bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] hover:border-[#5146E5]/50 dark:hover:border-[#635BFF]/60 rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all duration-150 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#5146E5]/10 dark:bg-[#635BFF]/15 text-[#5146E5] dark:text-[#A5B4FC] flex items-center justify-center">
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <span className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] tabular-nums">
                      {count} {count === 1 ? 'offer' : 'offers'}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#171923] dark:text-[#F1F5F9] group-hover:text-[#5146E5] dark:group-hover:text-[#A5B4FC] transition-colors">
                    {item.category}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                    {item.description}
                  </p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onEnterApp('mentor')}
              className="text-left group bg-[#5146E5] hover:bg-[#4338CA] text-white rounded-xl p-5 shadow-sm transition-colors flex flex-col justify-between"
            >
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
                <Sparkles className="w-[18px] h-[18px]" />
              </div>
              <div className="mt-4">
                <h3 className="font-display text-base font-semibold">Teach Your Specialty</h3>
                <p className="mt-1.5 text-sm text-white/80 leading-relaxed">
                  Open the Mentor Desk to publish your own skill offer and start earning credits.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Featured Mentors */}
        <section
          id="mentors"
          className="border-t border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#121521]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                  Verified Peer Mentors
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
                  Learn directly from campus practitioners
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('leaderboard')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View mentor leaderboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredMentors.map((mentor) => {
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
                    onExplore={() => onEnterApp('marketplace')}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Student Testimonials & About */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC]">
                Student Outcomes
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] [text-wrap:balance]">
                Built for focused, mutual growth across departments
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                SkillSwap replaces informal favor-trading with a deterministic time-credit ledger,
                conflict-free calendar slots, and clear accountability rules.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onEnterApp('overview')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Continue as Demo Member</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateAuth('signup')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] text-sm font-semibold text-[#171923] dark:text-[#F1F5F9] transition-colors"
                >
                  <span>Create Account</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {testimonials.map((item) => (
                <div
                  key={item.member.id}
                  className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-xl p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-[#171923] dark:text-[#F1F5F9] leading-relaxed">
                      "{item.quote}"
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E8EAF0] dark:border-[#23283B] flex items-center gap-3">
                    <Avatar src={item.member.avatarUrl} name={item.member.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] truncate">
                        {item.member.name}
                      </p>
                      <p className="text-[11px] text-[#737B8C] dark:text-[#94A3B8] truncate">
                        {item.member.department} · {item.outcome}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#121521]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo />
            <p className="text-xs text-[#737B8C] dark:text-[#94A3B8]">
              Share Skills. Exchange Time. Grow Together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#737B8C] dark:text-[#94A3B8]">
            <div>
              <span className="font-semibold text-[#171923] dark:text-[#F1F5F9]">
                Name: Adarsh Sharma
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-medium text-[#171923] dark:text-[#F1F5F9]">
                Roll Number: 2601030110
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-[#171923] dark:text-[#F1F5F9] hover:bg-[#F8F9FC] dark:hover:bg-[#191D2D] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
