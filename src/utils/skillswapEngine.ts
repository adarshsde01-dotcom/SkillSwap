import {
  Booking,
  SkillOffer,
  WalletTransaction,
} from '../types';

export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const MAX_ACTIVE_BOOKINGS = 3;

export function getActiveLearnerBookingsCount(
  bookings: Booking[],
  memberId: string
): number {
  return bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Upcoming'
  ).length;
}

export function getMemberTransactions(
  transactions: WalletTransaction[],
  memberId: string
): WalletTransaction[] {
  return transactions
    .filter((t) => t.memberId === memberId)
    .sort((a, b) => new Date(b.timestampISO).getTime() - new Date(a.timestampISO).getTime());
}

export function getMemberAvailableCredits(
  transactions: WalletTransaction[],
  memberId: string
): number {
  return transactions
    .filter((t) => t.memberId === memberId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getMemberWalletSummary(
  transactions: WalletTransaction[],
  memberId: string
): {
  available: number;
  totalEarned: number;
  teachingEarned: number;
  totalSpent: number;
  totalRefunded: number;
} {
  const memberTxns = transactions.filter((t) => t.memberId === memberId);

  let available = 0;
  let totalEarned = 0;
  let teachingEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;

  for (const txn of memberTxns) {
    available += txn.amount;
    if (txn.type === 'session_earning') {
      teachingEarned += txn.amount;
      totalEarned += txn.amount;
    } else if (txn.type === 'welcome_bonus') {
      totalEarned += txn.amount;
    } else if (txn.type === 'booking_debit') {
      totalSpent += Math.abs(txn.amount);
    } else if (txn.type === 'cancellation_refund') {
      totalRefunded += txn.amount;
      totalSpent = Math.max(0, totalSpent - txn.amount);
    }
  }

  return {
    available,
    totalEarned,
    teachingEarned,
    totalSpent,
    totalRefunded,
  };
}

export function checkSlotOverlap(
  bookings: Booking[],
  memberId: string,
  startISO: string,
  endISO: string
): Booking | null {
  const newStart = new Date(startISO).getTime();
  const newEnd = new Date(endISO).getTime();

  for (const booking of bookings) {
    if (booking.status !== 'Upcoming') continue;
    if (booking.learnerId !== memberId && booking.mentorId !== memberId) continue;

    const existingStart = new Date(booking.slotStartISO).getTime();
    const existingEnd = new Date(booking.slotEndISO).getTime();

    if (newStart < existingEnd && existingStart < newEnd) {
      return booking;
    }
  }
  return null;
}

export function isRefundEligible(
  slotStartISO: string,
  nowMs: number = Date.now()
): {
  eligible: boolean;
  msRemaining: number;
  hoursRemaining: number;
} {
  const startMs = new Date(slotStartISO).getTime();
  const msRemaining = startMs - nowMs;
  return {
    eligible: msRemaining >= TWO_HOURS_MS,
    msRemaining,
    hoursRemaining: +(msRemaining / (60 * 60 * 1000)).toFixed(1),
  };
}

export function calculateCancellationRefund(
  creditCost: number,
  slotStartISO: string,
  initiatedBy: 'learner' | 'mentor' = 'learner',
  nowMs: number = Date.now()
): {
  refundAmount: number;
  isFullRefund: boolean;
  eligibleForFull: boolean;
  msRemaining: number;
  hoursRemaining: number;
} {
  const { eligible, msRemaining, hoursRemaining } = isRefundEligible(slotStartISO, nowMs);
  if (initiatedBy === 'mentor' || eligible) {
    return {
      refundAmount: creditCost,
      isFullRefund: true,
      eligibleForFull: eligible,
      msRemaining,
      hoursRemaining,
    };
  }
  return {
    refundAmount: Math.floor(creditCost * 0.5),
    isFullRefund: false,
    eligibleForFull: false,
    msRemaining,
    hoursRemaining,
  };
}

export function generateUniqueBookingId(existingBookings: Booking[]): string {
  const existingIds = new Set(existingBookings.map((b) => b.id));
  for (let i = 0; i < 1000; i++) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const attempt = `BK-2612-${randomNum}`;
    if (!existingIds.has(attempt)) return attempt;
  }
  return `BK-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
}

export function generateUniqueTxnId(existingTxns: WalletTransaction[]): string {
  const existingIds = new Set(existingTxns.map((t) => t.id));
  for (let i = 0; i < 1000; i++) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const attempt = `TXN-${randomNum}`;
    if (!existingIds.has(attempt)) return attempt;
  }
  return `TXN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
}

export function getOfferRating(offer: SkillOffer): number {
  if (offer.ratingCount === 0) return 0;
  return +(offer.ratingSum / offer.ratingCount).toFixed(1);
}

export function getAvailableSlots(offer: SkillOffer): SkillOffer['slots'] {
  const now = Date.now();
  return offer.slots.filter((s) => !s.isBooked && new Date(s.startISO).getTime() > now);
}

export function getMentorStats(
  memberId: string,
  offers: SkillOffer[],
  bookings: Booking[],
  transactions: WalletTransaction[]
) {
  const memberOffers = offers.filter((o) => o.mentorId === memberId);
  const completedTaught = bookings.filter(
    (b) => b.mentorId === memberId && b.status === 'Completed'
  );
  const creditsEarned = transactions
    .filter((t) => t.memberId === memberId && t.type === 'session_earning')
    .reduce((sum, t) => sum + t.amount, 0);

  let ratingSum = 0;
  let ratingCount = 0;
  for (const o of memberOffers) {
    ratingSum += o.ratingSum;
    ratingCount += o.ratingCount;
  }

  const avgRating = ratingCount > 0 ? +(ratingSum / ratingCount).toFixed(1) : 5.0;

  return {
    offerCount: memberOffers.length,
    sessionsTaught: completedTaught.length,
    creditsEarned,
    avgRating,
    reviewCount: ratingCount,
  };
}

export function getTimeGreeting(fullName: string): string {
  const firstName = fullName.split(' ')[0] || fullName;
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${firstName}!`;
  if (hour < 17) return `Good afternoon, ${firstName}!`;
  return `Good evening, ${firstName}!`;
}

export function formatSlotDateTime(startISO: string, endISO?: string): string {
  const start = new Date(startISO);
  const datePart = start.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startTime = start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (!endISO) {
    return `${datePart} · ${startTime}`;
  }
  const end = new Date(endISO);
  const endTime = end.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${startTime} – ${endTime}`;
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 1) return 'Just now';
  if (absMins < 60) return diffMs >= 0 ? `${absMins}m ago` : `in ${absMins}m`;
  const absHours = Math.round(absMins / 60);
  if (absHours < 24) return diffMs >= 0 ? `${absHours}h ago` : `in ${absHours}h`;
  const absDays = Math.round(absHours / 24);
  return diffMs >= 0 ? `${absDays}d ago` : `in ${absDays}d`;
}

export function exportLedgerToCSV(
  transactions: WalletTransaction[],
  memberName: string
): void {
  const headers = ['Transaction ID', 'Type', 'Related Session', 'Booking ID', 'Date & Time', 'Credits', 'Status'];
  const typeLabel: Record<WalletTransaction['type'], string> = {
    welcome_bonus: 'Welcome Bonus',
    session_earning: 'Session Earning',
    booking_debit: 'Booking Deduction',
    cancellation_refund: 'Cancellation Refund',
  };

  const rows = transactions.map((t) => [
    t.id,
    typeLabel[t.type],
    `"${t.relatedSessionTitle.replace(/"/g, '""')}"`,
    t.relatedBookingId || '-',
    `"${formatTimestamp(t.timestampISO)}"`,
    t.amount > 0 ? `+${t.amount}` : `${t.amount}`,
    t.status,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = memberName.toLowerCase().replace(/\s+/g, '-');
  link.href = url;
  link.setAttribute('download', `skillswap-ledger-${slug}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
