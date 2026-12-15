export type SkillCategory =
  | 'Engineering'
  | 'Design'
  | 'Data & AI'
  | 'Product & Career'
  | 'Languages';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type BookingStatus = 'Upcoming' | 'Completed' | 'Cancelled';

export type TransactionType =
  | 'welcome_bonus'
  | 'session_earning'
  | 'booking_debit'
  | 'cancellation_refund';

export type TransactionStatus = 'Completed' | 'Refunded';

export type DashboardTab =
  | 'overview'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'leaderboard'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export interface Member {
  id: string;
  name: string;
  role: string;
  department: string;
  rollNumber?: string;
  avatarUrl: string;
  bio: string;
  skillsLearning: string[];
  joinedDate: string;
}

export interface TimeSlot {
  id: string;
  startISO: string;
  endISO: string;
  isBooked: boolean;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  category: SkillCategory;
  level: ExperienceLevel;
  durationMinutes: number;
  creditCost: number;
  description: string;
  outcomes: string[];
  slots: TimeSlot[];
  isActive: boolean;
  ratingSum: number;
  ratingCount: number;
  createdAtISO: string;
}

export interface Booking {
  id: string; // Unique booking ID, e.g. BK-2612-1042
  offerId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  learnerId: string;
  slotId: string;
  slotStartISO: string;
  slotEndISO: string;
  durationMinutes: number;
  creditCost: number;
  status: BookingStatus;
  createdAtISO: string;
  completedAtISO?: string;
  cancelledAtISO?: string;
  cancelledBy?: 'learner' | 'mentor';
  refundAmount?: number;
  rating?: number;
  reviewComment?: string;
  ratedAtISO?: string;
}

export interface WalletTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  relatedBookingId?: string;
  relatedSessionTitle: string;
  timestampISO: string;
  amount: number; // positive for credits in, negative for credits out
  status: TransactionStatus;
}

export interface AppNotification {
  id: string;
  memberId: string;
  title: string;
  message: string;
  timestampISO: string;
  read: boolean;
  kind: 'booking' | 'refund' | 'earning' | 'rating';
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  transactions: WalletTransaction[];
  notifications: AppNotification[];
  preferences: {
    sessionReminders: boolean;
    walletAlerts: boolean;
    weeklyDigest: boolean;
  };
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
