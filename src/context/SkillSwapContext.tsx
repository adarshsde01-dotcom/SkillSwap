import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seedData';
import {
  Booking,
  DashboardTab,
  ExperienceLevel,
  Member,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
  ThemeMode,
  ToastItem,
  WalletTransaction,
} from '../types';
import {
  calculateCancellationRefund,
  checkSlotOverlap,
  formatSlotDateTime,
  generateUniqueBookingId,
  generateUniqueTxnId,
  getActiveLearnerBookingsCount,
  getMemberAvailableCredits,
  MAX_ACTIVE_BOOKINGS,
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
} from '../utils/skillswapEngine';

const STORAGE_KEY = 'skillswap_app_state_v1';
const THEME_KEY = 'skillswap_theme';
const NAV_KEY = 'skillswap_nav_v1';

export type AppViewMode = 'landing' | 'app';

interface CreateOfferInput {
  title: string;
  category: SkillCategory;
  level: ExperienceLevel;
  durationMinutes: number;
  creditCost: number;
  description: string;
  outcomes: string[];
  slots: { startISO: string; endISO: string }[];
}

interface ActionResult {
  ok: boolean;
  message: string;
  bookingId?: string;
}

interface SkillSwapContextValue {
  state: SkillSwapState;
  activeMember: Member;
  activeCredits: number;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  viewMode: AppViewMode;
  setViewMode: (mode: AppViewMode) => void;
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  isSwitchingMember: boolean;
  switchMember: (memberId: string) => void;
  continueAsDemoMember: (tab?: DashboardTab) => void;
  // Business Logic
  bookSession: (offerId: string, slotId: string) => ActionResult;
  cancelBooking: (bookingId: string, initiatedBy?: 'learner' | 'mentor') => ActionResult;
  completeBooking: (bookingId: string) => ActionResult;
  rateBooking: (bookingId: string, rating: number, comment: string) => ActionResult;
  createOffer: (input: CreateOfferInput) => ActionResult;
  toggleOfferStatus: (offerId: string) => void;
  addSlotToOffer: (offerId: string, startISO: string, endISO: string) => ActionResult;
  markAllNotificationsRead: () => void;
  updatePreferences: (patch: Partial<SkillSwapState['preferences']>) => void;
  resetDemoData: () => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

function loadInitialState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (
        parsed &&
        parsed.version === 3 &&
        Array.isArray(parsed.members) &&
        parsed.members.length === 4 &&
        Array.isArray(parsed.offers)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean v3 demo seed state
  }
  return createSeedState();
}

function loadInitialNav(): { viewMode: AppViewMode; activeTab: DashboardTab } {
  try {
    const raw = localStorage.getItem(NAV_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { viewMode?: AppViewMode; activeTab?: DashboardTab };
      const validView: AppViewMode = parsed.viewMode === 'app' ? 'app' : 'landing';
      const validTabs: DashboardTab[] = [
        'overview',
        'marketplace',
        'wallet',
        'sessions',
        'mentor',
        'leaderboard',
        'settings',
      ];
      const validTab: DashboardTab =
        parsed.activeTab && validTabs.includes(parsed.activeTab) ? parsed.activeTab : 'overview';
      return { viewMode: validView, activeTab: validTab };
    }
  } catch {
    // ignore
  }
  return { viewMode: 'landing', activeTab: 'overview' };
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const [theme, setThemeState] = useState<ThemeMode>(loadInitialTheme);
  const [initialNav] = useState(loadInitialNav);
  const [viewMode, setViewMode] = useState<AppViewMode>(initialNav.viewMode);
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialNav.activeTab);
  const [isSwitchingMember, setIsSwitchingMember] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(NAV_KEY, JSON.stringify({ viewMode, activeTab }));
    } catch {
      // ignore
    }
  }, [viewMode, activeTab]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const continueAsDemoMember = useCallback((tab: DashboardTab = 'overview') => {
    setActiveTab(tab);
    setViewMode('app');
  }, []);

  const activeMember = useMemo(() => {
    return state.members.find((m) => m.id === state.activeMemberId) || state.members[0];
  }, [state.members, state.activeMemberId]);

  const activeCredits = useMemo(() => {
    return getMemberAvailableCredits(state.transactions, activeMember.id);
  }, [state.transactions, activeMember.id]);

  const switchMember = useCallback(
    (memberId: string) => {
      if (memberId === state.activeMemberId) return;
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setIsSwitchingMember(true);
      window.setTimeout(() => {
        setState((prev) => ({ ...prev, activeMemberId: memberId }));
        setIsSwitchingMember(false);
        pushToast({
          type: 'info',
          title: `Switched to ${target.name}`,
          message: 'Credit wallet, marketplace eligibility, sessions, and mentor desk updated.',
        });
      }, 150);
    },
    [state.activeMemberId, state.members, pushToast]
  );

  const bookSession = useCallback(
    (offerId: string, slotId: string): ActionResult => {
      const offer = state.offers.find((o) => o.id === offerId);
      if (!offer || !offer.isActive) {
        return { ok: false, message: 'This skill offer is no longer available.' };
      }

      if (offer.mentorId === activeMember.id) {
        return { ok: false, message: 'You cannot book your own skill offer.' };
      }

      const slot = offer.slots.find((s) => s.id === slotId);
      if (!slot || slot.isBooked) {
        return { ok: false, message: 'This time slot has already been booked.' };
      }

      if (new Date(slot.startISO).getTime() <= Date.now()) {
        return { ok: false, message: 'This time slot is in the past.' };
      }

      const activeBookingsCount = getActiveLearnerBookingsCount(state.bookings, activeMember.id);
      if (activeBookingsCount >= MAX_ACTIVE_BOOKINGS) {
        return {
          ok: false,
          message: `Maximum active booking limit (${MAX_ACTIVE_BOOKINGS}) reached. Complete or cancel an upcoming session before booking another.`,
        };
      }

      const currentBalance = getMemberAvailableCredits(state.transactions, activeMember.id);
      if (currentBalance < offer.creditCost) {
        return {
          ok: false,
          message: `Insufficient credits. Need ${offer.creditCost} credits, available balance is ${currentBalance}.`,
        };
      }

      const learnerConflict = checkSlotOverlap(
        state.bookings,
        activeMember.id,
        slot.startISO,
        slot.endISO
      );
      if (learnerConflict) {
        return {
          ok: false,
          message: `Schedule conflict with "${learnerConflict.skillTitle}" (${formatSlotDateTime(
            learnerConflict.slotStartISO,
            learnerConflict.slotEndISO
          )}).`,
        };
      }

      const mentorConflict = checkSlotOverlap(
        state.bookings,
        offer.mentorId,
        slot.startISO,
        slot.endISO
      );
      if (mentorConflict) {
        return {
          ok: false,
          message: 'The mentor already has another booked session during this time window.',
        };
      }

      const bookingId = generateUniqueBookingId(state.bookings);
      const txnId = generateUniqueTxnId(state.transactions);
      const nowISO = new Date().toISOString();

      const newBooking: Booking = {
        id: bookingId,
        offerId: offer.id,
        skillTitle: offer.title,
        category: offer.category,
        mentorId: offer.mentorId,
        learnerId: activeMember.id,
        slotId: slot.id,
        slotStartISO: slot.startISO,
        slotEndISO: slot.endISO,
        durationMinutes: offer.durationMinutes,
        creditCost: offer.creditCost,
        status: 'Upcoming',
        createdAtISO: nowISO,
      };

      const debitTxn: WalletTransaction = {
        id: txnId,
        memberId: activeMember.id,
        type: 'booking_debit',
        relatedBookingId: bookingId,
        relatedSessionTitle: offer.title,
        timestampISO: nowISO,
        amount: -offer.creditCost,
        status: 'Completed',
      };

      const mentor = state.members.find((m) => m.id === offer.mentorId);

      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? {
                ...o,
                slots: o.slots.map((s) => (s.id === slotId ? { ...s, isBooked: true } : s)),
              }
            : o
        ),
        bookings: [newBooking, ...prev.bookings],
        transactions: [debitTxn, ...prev.transactions],
        notifications: [
          {
            id: `notif-${Date.now()}-l`,
            memberId: activeMember.id,
            title: 'Session booked',
            message: `${offer.title} with ${mentor?.name || 'mentor'} (${bookingId}).`,
            timestampISO: nowISO,
            read: false,
            kind: 'booking',
          },
          {
            id: `notif-${Date.now()}-m`,
            memberId: offer.mentorId,
            title: 'New incoming booking',
            message: `${activeMember.name} booked ${offer.title} (${bookingId}).`,
            timestampISO: nowISO,
            read: false,
            kind: 'booking',
          },
          ...prev.notifications,
        ],
      }));

      return {
        ok: true,
        bookingId,
        message: `Booked ${offer.title} (${bookingId}). ${offer.creditCost} credits deducted.`,
      };
    },
    [state.offers, state.transactions, state.bookings, state.members, activeMember]
  );

  const cancelBooking = useCallback(
    (bookingId: string, initiatedBy: 'learner' | 'mentor' = 'learner'): ActionResult => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        return { ok: false, message: 'Booking not found.' };
      }
      if (booking.status !== 'Upcoming') {
        return { ok: false, message: 'Only upcoming sessions can be cancelled.' };
      }

      if (initiatedBy === 'learner' && booking.learnerId !== activeMember.id) {
        return { ok: false, message: 'You can only cancel your own bookings.' };
      }
      if (initiatedBy === 'mentor' && booking.mentorId !== activeMember.id) {
        return { ok: false, message: 'You can only cancel sessions on your own mentor desk.' };
      }

      const nowISO = new Date().toISOString();
      const { refundAmount, isFullRefund } = calculateCancellationRefund(
        booking.creditCost,
        booking.slotStartISO,
        initiatedBy
      );

      const updatedTransactions = [...state.transactions];
      if (isFullRefund) {
        for (let i = 0; i < updatedTransactions.length; i++) {
          if (
            updatedTransactions[i].relatedBookingId === booking.id &&
            updatedTransactions[i].type === 'booking_debit'
          ) {
            updatedTransactions[i] = { ...updatedTransactions[i], status: 'Refunded' };
          }
        }
      }

      if (refundAmount > 0) {
        const refundTxnId = generateUniqueTxnId(updatedTransactions);
        updatedTransactions.unshift({
          id: refundTxnId,
          memberId: booking.learnerId,
          type: 'cancellation_refund',
          relatedBookingId: booking.id,
          relatedSessionTitle: `${isFullRefund ? 'Refund' : 'Partial Refund (50%)'}: ${booking.skillTitle}`,
          timestampISO: nowISO,
          amount: refundAmount,
          status: 'Completed',
        });
      }

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'Cancelled',
                cancelledAtISO: nowISO,
                cancelledBy: initiatedBy,
                refundAmount,
              }
            : b
        ),
        offers: prev.offers.map((o) =>
          o.id === booking.offerId
            ? {
                ...o,
                slots: o.slots.map((s) =>
                  s.id === booking.slotId ? { ...s, isBooked: false } : s
                ),
              }
            : o
        ),
        transactions: updatedTransactions,
        notifications: [
          {
            id: `notif-${Date.now()}-c`,
            memberId: booking.learnerId,
            title: isFullRefund
              ? 'Session cancelled & refunded'
              : refundAmount > 0
              ? 'Late cancellation — 50% refund issued'
              : 'Late cancellation processed',
            message: isFullRefund
              ? `${booking.skillTitle} (${booking.id}) cancelled. ${refundAmount} credits refunded.`
              : refundAmount > 0
              ? `${booking.skillTitle} (${booking.id}) cancelled under 2 hours before start. 50% refund (${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'}) issued.`
              : `${booking.skillTitle} (${booking.id}) cancelled under 2 hours before start. 50% rounded down = 0 credits refunded.`,
            timestampISO: nowISO,
            read: false,
            kind: 'refund',
          },
          ...prev.notifications,
        ],
      }));

      if (isFullRefund) {
        return {
          ok: true,
          message: `Session ${booking.id} cancelled. Full refund of ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'} issued to wallet.`,
        };
      }
      if (refundAmount > 0) {
        return {
          ok: true,
          message: `Session ${booking.id} cancelled within 2 hours of start. 50% refund (${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'}, rounded down) issued.`,
        };
      }
      return {
        ok: true,
        message: `Session ${booking.id} cancelled within 2 hours of start. 50% of 1 credit rounded down is 0 credits refunded.`,
      };
    },
    [state.bookings, state.transactions, activeMember.id]
  );

  const completeBooking = useCallback(
    (bookingId: string): ActionResult => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.status !== 'Upcoming') {
        return { ok: false, message: 'Only upcoming sessions can be marked completed.' };
      }
      if (booking.mentorId !== activeMember.id) {
        return { ok: false, message: 'Only the mentor can mark this session completed.' };
      }
      if (Date.now() < new Date(booking.slotStartISO).getTime()) {
        return {
          ok: false,
          message: 'Cannot complete a session before its scheduled start time.',
        };
      }

      const nowISO = new Date().toISOString();
      const earningTxnId = generateUniqueTxnId(state.transactions);

      const earningTxn: WalletTransaction = {
        id: earningTxnId,
        memberId: booking.mentorId,
        type: 'session_earning',
        relatedBookingId: booking.id,
        relatedSessionTitle: booking.skillTitle,
        timestampISO: nowISO,
        amount: booking.creditCost,
        status: 'Completed',
      };

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'Completed', completedAtISO: nowISO } : b
        ),
        transactions: [earningTxn, ...prev.transactions],
        notifications: [
          {
            id: `notif-${Date.now()}-e`,
            memberId: booking.mentorId,
            title: 'Credits earned',
            message: `+${booking.creditCost} credits settled for ${booking.skillTitle} (${booking.id}).`,
            timestampISO: nowISO,
            read: false,
            kind: 'earning',
          },
          {
            id: `notif-${Date.now()}-lr`,
            memberId: booking.learnerId,
            title: 'Session completed — rate your mentor',
            message: `${booking.skillTitle} (${booking.id}) is complete. Share a rating in My Sessions.`,
            timestampISO: nowISO,
            read: false,
            kind: 'rating',
          },
          ...prev.notifications,
        ],
      }));

      return {
        ok: true,
        message: `Session ${booking.id} marked completed. +${booking.creditCost} credits added to your wallet.`,
      };
    },
    [state.bookings, state.transactions, activeMember.id]
  );

  const rateBooking = useCallback(
    (bookingId: string, rating: number, comment: string): ActionResult => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.learnerId !== activeMember.id) {
        return { ok: false, message: 'Only the learner who attended can rate this session.' };
      }
      if (booking.status !== 'Completed') {
        return { ok: false, message: 'Only completed sessions can be rated.' };
      }
      if (booking.rating !== undefined) {
        return { ok: false, message: 'You have already rated this session.' };
      }
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return { ok: false, message: 'Rating must be between 1 and 5 stars.' };
      }

      const nowISO = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                rating,
                reviewComment: comment.trim(),
                ratedAtISO: nowISO,
              }
            : b
        ),
        offers: prev.offers.map((o) =>
          o.id === booking.offerId
            ? {
                ...o,
                ratingSum: o.ratingSum + rating,
                ratingCount: o.ratingCount + 1,
              }
            : o
        ),
        notifications: [
          {
            id: `notif-${Date.now()}-rt`,
            memberId: booking.mentorId,
            title: `Received ${rating}/5 rating`,
            message: `${activeMember.name} rated ${booking.skillTitle} (${booking.id}).`,
            timestampISO: nowISO,
            read: false,
            kind: 'rating',
          },
          ...prev.notifications,
        ],
      }));

      return {
        ok: true,
        message: `Thank you! Your ${rating}-star review for ${booking.id} has been recorded.`,
      };
    },
    [state.bookings, activeMember]
  );

  const createOffer = useCallback(
    (input: CreateOfferInput): ActionResult => {
      if (!input.title.trim() || !input.description.trim()) {
        return { ok: false, message: 'Please provide both a skill title and description.' };
      }
      if (
        !Number.isInteger(input.creditCost) ||
        input.creditCost < MIN_CREDIT_COST ||
        input.creditCost > MAX_CREDIT_COST
      ) {
        return {
          ok: false,
          message: `Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`,
        };
      }
      if (input.slots.length === 0) {
        return { ok: false, message: 'Please add at least one valid future time slot.' };
      }
      const nowMs = Date.now();
      for (const s of input.slots) {
        const startMs = new Date(s.startISO).getTime();
        const endMs = new Date(s.endISO).getTime();
        if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs || startMs <= nowMs) {
          return {
            ok: false,
            message: 'All offer availability slots must be valid dates scheduled in the future.',
          };
        }
      }

      const nowISO = new Date().toISOString();
      const offerId = `offer-${Date.now().toString(36)}`;

      const newOffer: SkillOffer = {
        id: offerId,
        mentorId: activeMember.id,
        title: input.title.trim(),
        category: input.category,
        level: input.level,
        durationMinutes: input.durationMinutes,
        creditCost: input.creditCost,
        description: input.description.trim(),
        outcomes: input.outcomes.filter((o) => o.trim().length > 0),
        slots: input.slots.map((s, idx) => ({
          id: `slot-${Date.now().toString(36)}-${idx}`,
          startISO: s.startISO,
          endISO: s.endISO,
          isBooked: false,
        })),
        isActive: true,
        ratingSum: 0,
        ratingCount: 0,
        createdAtISO: nowISO,
      };

      setState((prev) => ({
        ...prev,
        offers: [newOffer, ...prev.offers],
      }));

      return { ok: true, message: `"${newOffer.title}" is now live in the Marketplace.` };
    },
    [activeMember.id]
  );

  const toggleOfferStatus = useCallback((offerId: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) =>
        o.id === offerId ? { ...o, isActive: !o.isActive } : o
      ),
    }));
  }, []);

  const addSlotToOffer = useCallback(
    (offerId: string, startISO: string, endISO: string): ActionResult => {
      if (new Date(startISO).getTime() <= Date.now()) {
        return { ok: false, message: 'New slot must be scheduled in the future.' };
      }
      const offer = state.offers.find((o) => o.id === offerId);
      if (!offer || offer.mentorId !== activeMember.id) {
        return { ok: false, message: 'Offer not found.' };
      }

      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? {
                ...o,
                slots: [
                  ...o.slots,
                  {
                    id: `slot-${Date.now().toString(36)}`,
                    startISO,
                    endISO,
                    isBooked: false,
                  },
                ],
              }
            : o
        ),
      }));

      return { ok: true, message: 'New availability slot added.' };
    },
    [state.offers, activeMember.id]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.memberId === activeMember.id ? { ...n, read: true } : n
      ),
    }));
  }, [activeMember.id]);

  const updatePreferences = useCallback((patch: Partial<SkillSwapState['preferences']>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    pushToast({
      type: 'info',
      title: 'Demo workspace reset',
      message: 'All demo members, offers, bookings, and ledger entries restored.',
    });
  }, [pushToast]);

  const value: SkillSwapContextValue = {
    state,
    activeMember,
    activeCredits,
    theme,
    toggleTheme,
    setTheme,
    viewMode,
    setViewMode,
    activeTab,
    setActiveTab,
    isSwitchingMember,
    switchMember,
    continueAsDemoMember,
    bookSession,
    cancelBooking,
    completeBooking,
    rateBooking,
    createOffer,
    toggleOfferStatus,
    addSlotToOffer,
    markAllNotificationsRead,
    updatePreferences,
    resetDemoData,
    toasts,
    pushToast,
    dismissToast,
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) throw new Error('useSkillSwap must be used within SkillSwapProvider');
  return ctx;
}
