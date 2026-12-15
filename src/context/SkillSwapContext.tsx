import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createSeedState } from '../data/seedData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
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
  checkSlotOverlap,
  formatSlotDateTime,
  generateUniqueBookingId,
  generateUniqueTxnId,
  getMemberAvailableCredits,
  isRefundEligible,
} from '../utils/skillswapEngine';

const STORAGE_KEY = 'skillswap_app_state_v1';
const THEME_KEY = 'skillswap_theme';

export type AppViewMode = 'landing' | 'signin' | 'signup' | 'app';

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

interface AuthResult {
  ok: boolean;
  message: string;
  code?: string;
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
  // Auth
  authReady: boolean;
  authUser: User | null;
  isDemoMode: boolean;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<AuthResult>;
  signUpWithEmail: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  signOutAccount: () => Promise<void>;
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
      if (parsed && parsed.version === 1 && Array.isArray(parsed.members) && Array.isArray(parsed.offers)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed state
  }
  return createSeedState();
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

function mapFirebaseAuthError(error: unknown): { message: string; code?: string } {
  const err = error as { code?: string; message?: string };
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { code, message: 'Incorrect email address or password. Please try again.' };
    case 'auth/invalid-email':
      return { code, message: 'Please enter a valid email address.' };
    case 'auth/email-already-in-use':
      return { code, message: 'An account with this email already exists. Try signing in instead.' };
    case 'auth/weak-password':
      return { code, message: 'Password is too weak. Use at least 8 characters with letters and numbers.' };
    case 'auth/too-many-requests':
      return { code, message: 'Too many attempts. Please wait a moment and try again.' };
    case 'auth/popup-closed-by-user':
      return { code, message: 'Google sign-in window was closed before completing.' };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'Email/Password sign-in is not yet enabled in your Firebase Console (Authentication → Sign-in method). You can enable it there, sign in with Google, or Continue as Demo Member.',
      };
    case 'auth/network-request-failed':
      return { code, message: 'Network error. Check your connection and try again.' };
    default:
      return { code, message: err?.message || 'Authentication failed. Please try again.' };
  }
}

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const [theme, setThemeState] = useState<ThemeMode>(loadInitialTheme);
  const [viewMode, setViewMode] = useState<AppViewMode>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isSwitchingMember, setIsSwitchingMember] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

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

  // Sync Firebase Authenticated User into SkillSwap member roster & ledger safely
  const syncAuthenticatedUserToState = useCallback((user: User, customDisplayName?: string) => {
    const uid = user.uid;
    const displayName = (customDisplayName || user.displayName || user.email?.split('@')[0] || 'SkillSwap Member').trim();

    setState((prev) => {
      const existingMember = prev.members.find((m) => m.id === uid);
      const hasAnyTxn = prev.transactions.some((t) => t.memberId === uid);

      let nextMembers = prev.members;
      if (!existingMember) {
        const newMember: Member = {
          id: uid,
          name: displayName,
          role: 'SkillSwap Member',
          department: 'Community Exchange',
          avatarUrl: user.photoURL || '',
          bio: 'Verified SkillSwap member exchanging skills through time credits.',
          skillsLearning: ['Peer Mentorship'],
          joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        };
        nextMembers = [newMember, ...prev.members];
      } else if (customDisplayName && existingMember.name !== customDisplayName) {
        nextMembers = prev.members.map((m) =>
          m.id === uid ? { ...m, name: customDisplayName } : m
        );
      }

      let nextTxns = prev.transactions;
      if (!hasAnyTxn) {
        const starterTxn: WalletTransaction = {
          id: generateUniqueTxnId(prev.transactions),
          memberId: uid,
          type: 'welcome_bonus',
          relatedSessionTitle: 'SkillSwap Member Welcome Credit Grant',
          timestampISO: new Date().toISOString(),
          amount: 10,
          status: 'Completed',
        };
        nextTxns = [starterTxn, ...prev.transactions];
      }

      return {
        ...prev,
        activeMemberId: uid,
        members: nextMembers,
        transactions: nextTxns,
      };
    });
  }, []);

  const persistUserProfileToFirestore = useCallback(
    async (user: User, displayName: string, acceptedTerms: boolean) => {
      const uid = user.uid;
      const publicPath = `users/${uid}/public/profile`;
      const privatePath = `users/${uid}/private/info`;

      try {
        const publicRef = doc(db, 'users', uid, 'public', 'profile');
        await setDoc(
          publicRef,
          {
            uid,
            displayName: displayName.slice(0, 80),
            role: 'SkillSwap Member',
            department: 'Community Exchange',
            bio: 'Verified SkillSwap member exchanging skills through time credits.',
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, publicPath);
      }

      try {
        const privateRef = doc(db, 'users', uid, 'private', 'info');
        const existingSnap = await getDoc(privateRef);
        if (!existingSnap.exists()) {
          await setDoc(privateRef, {
            uid,
            email: (user.email || '').slice(0, 160),
            acceptedTerms,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(
            privateRef,
            {
              uid,
              email: (user.email || '').slice(0, 160),
              acceptedTerms,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, privatePath);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setIsDemoMode(false);
        syncAuthenticatedUserToState(user);
      }
    });
    return unsubscribe;
  }, [syncAuthenticatedUserToState]);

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

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean): Promise<AuthResult> => {
      try {
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setIsDemoMode(false);
        syncAuthenticatedUserToState(cred.user);
        setActiveTab('overview');
        setViewMode('app');
        pushToast({
          type: 'success',
          title: 'Signed in successfully',
          message: `Welcome back, ${cred.user.displayName || cred.user.email}.`,
        });
        return { ok: true, message: 'Signed in successfully.' };
      } catch (error) {
        const mapped = mapFirebaseAuthError(error);
        return { ok: false, message: mapped.message, code: mapped.code };
      }
    },
    [syncAuthenticatedUserToState, pushToast]
  );

  const signUpWithEmail = useCallback(
    async (fullName: string, email: string, password: string): Promise<AuthResult> => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: fullName.trim() });
        try {
          await persistUserProfileToFirestore(cred.user, fullName.trim(), true);
        } catch {
          // Firestore profile write logged by handleFirestoreError; continue session cleanly
        }
        setIsDemoMode(false);
        syncAuthenticatedUserToState(cred.user, fullName.trim());
        setActiveTab('overview');
        setViewMode('app');
        pushToast({
          type: 'success',
          title: 'Account created',
          message: `Welcome to SkillSwap, ${fullName.trim()}! 10 starter credits added.`,
        });
        return { ok: true, message: 'Account created successfully.' };
      } catch (error) {
        const mapped = mapFirebaseAuthError(error);
        return { ok: false, message: mapped.message, code: mapped.code };
      }
    },
    [persistUserProfileToFirestore, syncAuthenticatedUserToState, pushToast]
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const displayName = cred.user.displayName || cred.user.email?.split('@')[0] || 'Member';
      try {
        await persistUserProfileToFirestore(cred.user, displayName, true);
      } catch {
        // Firestore profile write logged
      }
      setIsDemoMode(false);
      syncAuthenticatedUserToState(cred.user, displayName);
      setActiveTab('overview');
      setViewMode('app');
      pushToast({
        type: 'success',
        title: 'Signed in with Google',
        message: `Welcome, ${displayName}.`,
      });
      return { ok: true, message: 'Signed in with Google.' };
    } catch (error) {
      const mapped = mapFirebaseAuthError(error);
      return { ok: false, message: mapped.message, code: mapped.code };
    }
  }, [persistUserProfileToFirestore, syncAuthenticatedUserToState, pushToast]);

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return {
        ok: true,
        message: `Password reset link sent to ${email.trim()}. Check your inbox.`,
      };
    } catch (error) {
      const mapped = mapFirebaseAuthError(error);
      return { ok: false, message: mapped.message, code: mapped.code };
    }
  }, []);

  const signOutAccount = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setIsDemoMode(true);
    setState((prev) => ({
      ...prev,
      activeMemberId: prev.members.find((m) => m.id === 'mem-adarsh')?.id || prev.members[0].id,
    }));
    setViewMode('signin');
    pushToast({
      type: 'info',
      title: 'Signed out',
      message: 'You have been signed out safely.',
    });
  }, [pushToast]);

  const continueAsDemoMember = useCallback(
    (tab: DashboardTab = 'overview') => {
      setIsDemoMode(true);
      setState((prev) => {
        const isCurrentDemo = prev.activeMemberId.startsWith('mem-');
        return {
          ...prev,
          activeMemberId: isCurrentDemo ? prev.activeMemberId : 'mem-adarsh',
        };
      });
      setActiveTab(tab);
      setViewMode('app');
    },
    []
  );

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
          message: 'Dashboard, wallet ledger, and mentor desk updated.',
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
      const { eligible } = isRefundEligible(booking.slotStartISO);
      const shouldRefund = initiatedBy === 'mentor' || eligible;
      const refundAmount = shouldRefund ? booking.creditCost : 0;

      const updatedTransactions = [...state.transactions];
      if (shouldRefund) {
        const refundTxnId = generateUniqueTxnId(updatedTransactions);
        for (let i = 0; i < updatedTransactions.length; i++) {
          if (
            updatedTransactions[i].relatedBookingId === booking.id &&
            updatedTransactions[i].type === 'booking_debit'
          ) {
            updatedTransactions[i] = { ...updatedTransactions[i], status: 'Refunded' };
          }
        }
        updatedTransactions.unshift({
          id: refundTxnId,
          memberId: booking.learnerId,
          type: 'cancellation_refund',
          relatedBookingId: booking.id,
          relatedSessionTitle: `Refund: ${booking.skillTitle}`,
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
            title: shouldRefund ? 'Session cancelled & refunded' : 'Late cancellation processed',
            message: shouldRefund
              ? `${booking.skillTitle} (${booking.id}) cancelled. ${refundAmount} credits refunded.`
              : `${booking.skillTitle} (${booking.id}) cancelled under 2 hours before start. No credit refund.`,
            timestampISO: nowISO,
            read: false,
            kind: 'refund',
          },
          ...prev.notifications,
        ],
      }));

      if (shouldRefund) {
        return {
          ok: true,
          message: `Session ${booking.id} cancelled. ${refundAmount} credits refunded to wallet.`,
        };
      }
      return {
        ok: true,
        message: `Session ${booking.id} cancelled within 2 hours of start. Credits forfeited per 2-hour policy.`,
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
      if (rating < 1 || rating > 5) {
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
      if (input.slots.length === 0) {
        return { ok: false, message: 'Please add at least one upcoming time slot.' };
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
    setIsDemoMode(true);
    pushToast({
      type: 'info',
      title: 'Demo workspace reset',
      message: 'All balances, offers, bookings, and ledger entries restored.',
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
    authReady,
    authUser,
    isDemoMode,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    signOutAccount,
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
