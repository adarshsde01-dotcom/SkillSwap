import { SkillSwapState } from '../types';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function isoFromOffset(offsetMs: number): string {
  const d = new Date(Date.now() + offsetMs);
  d.setSeconds(0, 0);
  return d.toISOString();
}

function slotRange(offsetMs: number, durationMinutes: number): { startISO: string; endISO: string } {
  const start = new Date(Date.now() + offsetMs);
  start.setSeconds(0, 0);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return {
    startISO: start.toISOString(),
    endISO: end.toISOString(),
  };
}

export const AVATAR_PATHS = {
  aarav: '/src/assets/images/avatar_adarsh_sharma_1797324270367.jpg',
  priya: '/src/assets/images/avatar_priya_nair_1797324271887.jpg',
  rahul: '/src/assets/images/avatar_rohan_kulkarni_1797324273338.jpg',
  sneha: '/src/assets/images/avatar_ananya_iyer_1797324270635.jpg',
} as const;

export function createSeedState(): SkillSwapState {
  const slot_py_1 = slotRange(-5 * DAY_MS, 60);
  const slot_py_2 = slotRange(6 * HOUR_MS, 60);
  const slot_py_3 = slotRange(28 * HOUR_MS, 60);
  const slot_py_4 = slotRange(52 * HOUR_MS, 60);

  const slot_react_1 = slotRange(-3 * DAY_MS, 60);
  const slot_react_2 = slotRange(18 * HOUR_MS, 60);
  const slot_react_3 = slotRange(42 * HOUR_MS, 60);

  const slot_figma_1 = slotRange(48 * 60 * 1000, 45); // 48 mins from now (tests < 2h cancellation rule)
  const slot_figma_2 = slotRange(12 * HOUR_MS, 45);
  const slot_figma_3 = slotRange(36 * HOUR_MS, 45);

  const slot_cloud_1 = slotRange(26 * HOUR_MS, 60);
  const slot_cloud_2 = slotRange(50 * HOUR_MS, 60);
  const slot_cloud_3 = slotRange(74 * HOUR_MS, 60);

  const slot_ds_1 = slotRange(-7 * DAY_MS, 45);
  const slot_ds_past_live = slotRange(-75 * 60 * 1000, 45); // started 75 mins ago (tests mentor completion after start)
  const slot_ds_2 = slotRange(30 * HOUR_MS, 45);
  const slot_ds_3 = slotRange(54 * HOUR_MS, 45);

  const slot_ts_1 = slotRange(8 * HOUR_MS, 60);
  const slot_ts_2 = slotRange(32 * HOUR_MS, 60);

  const slot_pm_1 = slotRange(14 * HOUR_MS, 45);
  const slot_pm_2 = slotRange(38 * HOUR_MS, 45);

  const slot_rust_1 = slotRange(-2 * DAY_MS, 60); // fully booked offer example

  const slot_pytorch_1 = slotRange(16 * HOUR_MS, 60);
  const slot_pytorch_2 = slotRange(40 * HOUR_MS, 60);

  const slot_eng_1 = slotRange(10 * HOUR_MS, 45);
  const slot_eng_2 = slotRange(34 * HOUR_MS, 45);

  const slot_jp_1 = slotRange(20 * HOUR_MS, 45);
  const slot_jp_2 = slotRange(44 * HOUR_MS, 45);

  const slot_prd_1 = slotRange(24 * HOUR_MS, 60);
  const slot_prd_2 = slotRange(48 * HOUR_MS, 60);

  const slot_cancel_hist = slotRange(-4 * DAY_MS, 60);
  const slot_sneha_2 = slotRange(22 * HOUR_MS, 60);

  return {
    version: 3,
    activeMemberId: 'mem-aarav',
    members: [
      {
        id: 'mem-aarav',
        name: 'Aarav Sharma',
        role: 'Full-Stack & Design Systems Lead',
        department: 'Computer Science Engineering',
        avatarUrl: AVATAR_PATHS.aarav,
        bio: 'Builds composable React hooks, strict TypeScript interfaces, and accessible design token libraries. Enjoys exchanging frontend reviews for cloud and ML mentorship.',
        skillsLearning: ['Distributed Systems', 'PyTorch Pipelines', 'Technical Pitching'],
        joinedDate: 'Sep 2025',
      },
      {
        id: 'mem-priya',
        name: 'Priya Verma',
        role: 'UI/UX & Product Communication Architect',
        department: 'Human-Computer Interaction',
        avatarUrl: AVATAR_PATHS.priya,
        bio: 'Crafts token-driven Figma component libraries, responsive layouts, and clear technical storytelling for capstone demos and interviews.',
        skillsLearning: ['Tailwind v4 Architecture', 'TypeScript Generics'],
        joinedDate: 'Aug 2025',
      },
      {
        id: 'mem-rahul',
        name: 'Rahul Mehta',
        role: 'Cloud Infrastructure & Systems Engineer',
        department: 'Distributed Systems',
        avatarUrl: AVATAR_PATHS.rahul,
        bio: 'Helps peers master high-availability system design, async concurrency patterns, and structured technical communication.',
        skillsLearning: ['React Component Architecture', 'Design Critique'],
        joinedDate: 'Jul 2025',
      },
      {
        id: 'mem-sneha',
        name: 'Sneha Kapoor',
        role: 'Applied ML & Product Strategy Mentor',
        department: 'Data Science & Analytics',
        avatarUrl: AVATAR_PATHS.sneha,
        bio: 'Specializes in reproducible Python data workflows, PyTorch model debugging, and sharp product requirements framing.',
        skillsLearning: ['React State Architecture', 'Figma Prototyping'],
        joinedDate: 'Aug 2025',
      },
    ],
    offers: [
      {
        id: 'offer-react-arch',
        mentorId: 'mem-aarav',
        title: 'React & TypeScript Component Architecture',
        category: 'Engineering',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        description:
          'Hands-on walkthrough of composable React hooks, strict TypeScript domain modeling, and predictable client state patterns without over-engineering.',
        outcomes: [
          'Refactor messy components into clean composable hooks',
          'Model strict TypeScript unions for error-free UI states',
          'Eliminate unnecessary re-renders in data-heavy dashboards',
        ],
        slots: [
          { id: 'slot-react-2', startISO: slot_react_2.startISO, endISO: slot_react_2.endISO, isBooked: false },
          { id: 'slot-react-3', startISO: slot_react_3.startISO, endISO: slot_react_3.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 24.5,
        ratingCount: 5,
        createdAtISO: isoFromOffset(-20 * DAY_MS),
      },
      {
        id: 'offer-design-systems',
        mentorId: 'mem-aarav',
        title: 'SaaS Design Tokens & Tailwind v4 Systems',
        category: 'Design',
        level: 'Beginner',
        durationMinutes: 45,
        creditCost: 2,
        description:
          'Learn how to structure semantic color tokens, spacing scales, and dual light/dark themes that stay readable across complex SaaS views.',
        outcomes: [
          'Build an 8px spacing and typography hierarchy',
          'Implement clean light and dark contrast pairing',
          'Audit UI layouts for visual balance and accessibility',
        ],
        slots: [
          { id: 'slot-ds-past-live', startISO: slot_ds_past_live.startISO, endISO: slot_ds_past_live.endISO, isBooked: true },
          { id: 'slot-ds-2', startISO: slot_ds_2.startISO, endISO: slot_ds_2.endISO, isBooked: false },
          { id: 'slot-ds-3', startISO: slot_ds_3.startISO, endISO: slot_ds_3.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 19.2,
        ratingCount: 4,
        createdAtISO: isoFromOffset(-18 * DAY_MS),
      },
      {
        id: 'offer-ts-generics',
        mentorId: 'mem-aarav',
        title: 'Advanced TypeScript Generics & Type Guards',
        category: 'Engineering',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 2,
        description:
          'Stop fighting compiler errors. Learn discriminated unions, mapped types, and type-safe API response wrappers through live coding.',
        outcomes: [
          'Write reusable generic utilities without any-casts',
          'Design exhaustively checked state reducers',
          'Build type-safe form validation helpers',
        ],
        slots: [
          { id: 'slot-ts-1', startISO: slot_ts_1.startISO, endISO: slot_ts_1.endISO, isBooked: false },
          { id: 'slot-ts-2', startISO: slot_ts_2.startISO, endISO: slot_ts_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 14.4,
        ratingCount: 3,
        createdAtISO: isoFromOffset(-12 * DAY_MS),
      },
      {
        id: 'offer-figma-auto',
        mentorId: 'mem-priya',
        title: 'Figma Auto-Layout & Interactive Prototyping',
        category: 'Design',
        level: 'Beginner',
        durationMinutes: 45,
        creditCost: 2,
        description:
          'Practical critique and live workshop on responsive Figma frames, variable tokens, and clickable developer handoff prototypes.',
        outcomes: [
          'Master nested Auto-Layout constraints for responsive cards',
          'Set up clean component variants with boolean properties',
          'Prepare crisp spacing specs for frontend handoff',
        ],
        slots: [
          { id: 'slot-figma-1', startISO: slot_figma_1.startISO, endISO: slot_figma_1.endISO, isBooked: true },
          { id: 'slot-figma-2', startISO: slot_figma_2.startISO, endISO: slot_figma_2.endISO, isBooked: false },
          { id: 'slot-figma-3', startISO: slot_figma_3.startISO, endISO: slot_figma_3.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 24.0,
        ratingCount: 5,
        createdAtISO: isoFromOffset(-15 * DAY_MS),
      },
      {
        id: 'offer-tech-english',
        mentorId: 'mem-priya',
        title: 'Technical Presentation & Demo Pitch Fluency',
        category: 'Languages',
        level: 'Beginner',
        durationMinutes: 45,
        creditCost: 1,
        description:
          'Sharpen your spoken English clarity, slide pacing, and Q&A composure for capstone project defenses, hackathons, and internship interviews.',
        outcomes: [
          'Structure a crisp 3-minute technical product pitch',
          'Replace filler phrasing with clear engineering explanations',
          'Practice confident answers to tough follow-up questions',
        ],
        slots: [
          { id: 'slot-eng-1', startISO: slot_eng_1.startISO, endISO: slot_eng_1.endISO, isBooked: false },
          { id: 'slot-eng-2', startISO: slot_eng_2.startISO, endISO: slot_eng_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 19.6,
        ratingCount: 4,
        createdAtISO: isoFromOffset(-8 * DAY_MS),
      },
      {
        id: 'offer-product-resume',
        mentorId: 'mem-priya',
        title: 'Engineering Portfolio & Technical Case Studies',
        category: 'Product & Career',
        level: 'Beginner',
        durationMinutes: 45,
        creditCost: 1,
        description:
          'One-on-one audit of your GitHub READMEs, live project walkthroughs, and concise bullet framing for internship and startup interviews.',
        outcomes: [
          'Turn class projects into crisp outcome-driven case studies',
          'Structure technical architecture diagrams for recruiters',
          'Eliminate vague buzzwords from project summaries',
        ],
        slots: [
          { id: 'slot-pm-1', startISO: slot_pm_1.startISO, endISO: slot_pm_1.endISO, isBooked: false },
          { id: 'slot-pm-2', startISO: slot_pm_2.startISO, endISO: slot_pm_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 19.6,
        ratingCount: 4,
        createdAtISO: isoFromOffset(-10 * DAY_MS),
      },
      {
        id: 'offer-cloud-sys',
        mentorId: 'mem-rahul',
        title: 'Cloud Architecture & System Design Review',
        category: 'Engineering',
        level: 'Advanced',
        durationMinutes: 60,
        creditCost: 3,
        description:
          'Deep-dive whiteboard session on caching strategies, relational vs document trade-offs, horizontal scaling, and resilient queue workers.',
        outcomes: [
          'Estimate QPS, storage, and bandwidth budgets rapidly',
          'Design fault-tolerant read/write paths with clear SLAs',
          'Practice structured architectural communication',
        ],
        slots: [
          { id: 'slot-cloud-1', startISO: slot_cloud_1.startISO, endISO: slot_cloud_1.endISO, isBooked: true },
          { id: 'slot-cloud-2', startISO: slot_cloud_2.startISO, endISO: slot_cloud_2.endISO, isBooked: false },
          { id: 'slot-cloud-3', startISO: slot_cloud_3.startISO, endISO: slot_cloud_3.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 34.3,
        ratingCount: 7,
        createdAtISO: isoFromOffset(-30 * DAY_MS),
      },
      {
        id: 'offer-rust-concurrency',
        mentorId: 'mem-rahul',
        title: 'Systems Concurrency & Async Runtime Lab',
        category: 'Engineering',
        level: 'Advanced',
        durationMinutes: 60,
        creditCost: 4,
        description:
          'Intensive walkthrough of thread pools, lock-free channels, and async I/O profiling. Currently at full cohort capacity.',
        outcomes: [
          'Diagnose contention bottlenecks using flamegraphs',
          'Implement bounded backpressure queues safely',
        ],
        slots: [
          { id: 'slot-rust-1', startISO: slot_rust_1.startISO, endISO: slot_rust_1.endISO, isBooked: true },
        ],
        isActive: true,
        ratingSum: 15.0,
        ratingCount: 3,
        createdAtISO: isoFromOffset(-14 * DAY_MS),
      },
      {
        id: 'offer-japanese-n4',
        mentorId: 'mem-rahul',
        title: 'Conversational Japanese & JLPT N4 Reading Lab',
        category: 'Languages',
        level: 'Intermediate',
        durationMinutes: 45,
        creditCost: 2,
        description:
          'Interactive speaking and grammar practice covering everyday campus dialogue, keigo essentials, and N4 reading comprehension strategies.',
        outcomes: [
          'Drill natural verb conjugations in 1:1 conversation',
          'Break down multi-clause N4 reading passages',
          'Build a spaced-repetition kanji study plan',
        ],
        slots: [
          { id: 'slot-jp-1', startISO: slot_jp_1.startISO, endISO: slot_jp_1.endISO, isBooked: false },
          { id: 'slot-jp-2', startISO: slot_jp_2.startISO, endISO: slot_jp_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 14.1,
        ratingCount: 3,
        createdAtISO: isoFromOffset(-6 * DAY_MS),
      },
      {
        id: 'offer-python-ml',
        mentorId: 'mem-sneha',
        title: 'Python Data Pipelines & Exploratory ML',
        category: 'Data & AI',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        description:
          'End-to-end session covering vectorized pandas transforms, clean feature engineering, and baseline scikit-learn evaluation workflows.',
        outcomes: [
          'Structure reproducible cleaning and validation pipelines',
          'Avoid common data leakage mistakes during cross-validation',
          'Interpret precision-recall trade-offs cleanly',
        ],
        slots: [
          { id: 'slot-py-2', startISO: slot_py_2.startISO, endISO: slot_py_2.endISO, isBooked: false },
          { id: 'slot-py-3', startISO: slot_py_3.startISO, endISO: slot_py_3.endISO, isBooked: false },
          { id: 'slot-py-4', startISO: slot_py_4.startISO, endISO: slot_py_4.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 29.4,
        ratingCount: 6,
        createdAtISO: isoFromOffset(-25 * DAY_MS),
      },
      {
        id: 'offer-pytorch-debug',
        mentorId: 'mem-sneha',
        title: 'PyTorch Training Loops & Gradient Debugging',
        category: 'Data & AI',
        level: 'Advanced',
        durationMinutes: 60,
        creditCost: 5,
        description:
          'Diagnose vanishing gradients, tensor shape mismatches, mixed-precision bottlenecks, and slow DataLoader workers in live PyTorch projects.',
        outcomes: [
          'Profile GPU/CPU DataLoader throughput cleanly',
          'Isolate exploding loss and normalization bugs',
          'Structure modular experiment checkpoints',
        ],
        slots: [
          { id: 'slot-pytorch-1', startISO: slot_pytorch_1.startISO, endISO: slot_pytorch_1.endISO, isBooked: false },
          { id: 'slot-pytorch-2', startISO: slot_pytorch_2.startISO, endISO: slot_pytorch_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 24.5,
        ratingCount: 5,
        createdAtISO: isoFromOffset(-9 * DAY_MS),
      },
      {
        id: 'offer-product-prd',
        mentorId: 'mem-sneha',
        title: 'Product Discovery, PRDs & User Metrics',
        category: 'Product & Career',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        description:
          'Turn raw feature ideas into scoped Product Requirements Documents with clear north-star metrics, edge-case matrices, and rollout milestones.',
        outcomes: [
          'Draft a one-page PRD for a student or SaaS product',
          'Define actionable activation and retention metrics',
          'Prioritize v1 scope without feature bloat',
        ],
        slots: [
          { id: 'slot-prd-1', startISO: slot_prd_1.startISO, endISO: slot_prd_1.endISO, isBooked: false },
          { id: 'slot-prd-2', startISO: slot_prd_2.startISO, endISO: slot_prd_2.endISO, isBooked: false },
        ],
        isActive: true,
        ratingSum: 19.2,
        ratingCount: 4,
        createdAtISO: isoFromOffset(-5 * DAY_MS),
      },
    ],
    bookings: [
      {
        id: 'BK-2612-1041',
        offerId: 'offer-cloud-sys',
        skillTitle: 'Cloud Architecture & System Design Review',
        category: 'Engineering',
        mentorId: 'mem-rahul',
        learnerId: 'mem-aarav',
        slotId: 'slot-cloud-1',
        slotStartISO: slot_cloud_1.startISO,
        slotEndISO: slot_cloud_1.endISO,
        durationMinutes: 60,
        creditCost: 3,
        status: 'Upcoming',
        createdAtISO: isoFromOffset(-14 * HOUR_MS),
      },
      {
        id: 'BK-2612-1042',
        offerId: 'offer-figma-auto',
        skillTitle: 'Figma Auto-Layout & Interactive Prototyping',
        category: 'Design',
        mentorId: 'mem-priya',
        learnerId: 'mem-aarav',
        slotId: 'slot-figma-1',
        slotStartISO: slot_figma_1.startISO,
        slotEndISO: slot_figma_1.endISO,
        durationMinutes: 45,
        creditCost: 2,
        status: 'Upcoming',
        createdAtISO: isoFromOffset(-6 * HOUR_MS),
      },
      {
        id: 'BK-2612-1035',
        offerId: 'offer-python-ml',
        skillTitle: 'Python Data Pipelines & Exploratory ML',
        category: 'Data & AI',
        mentorId: 'mem-sneha',
        learnerId: 'mem-aarav',
        slotId: 'slot-py-1',
        slotStartISO: slot_py_1.startISO,
        slotEndISO: slot_py_1.endISO,
        durationMinutes: 60,
        creditCost: 3,
        status: 'Completed',
        createdAtISO: isoFromOffset(-6 * DAY_MS),
        completedAtISO: isoFromOffset(-5 * DAY_MS + HOUR_MS),
      },
      {
        id: 'BK-2612-1028',
        offerId: 'offer-react-arch',
        skillTitle: 'React & TypeScript Component Architecture',
        category: 'Engineering',
        mentorId: 'mem-aarav',
        learnerId: 'mem-rahul',
        slotId: 'slot-react-1',
        slotStartISO: slot_react_1.startISO,
        slotEndISO: slot_react_1.endISO,
        durationMinutes: 60,
        creditCost: 3,
        status: 'Completed',
        createdAtISO: isoFromOffset(-4 * DAY_MS),
        completedAtISO: isoFromOffset(-3 * DAY_MS + HOUR_MS),
        rating: 5,
        reviewComment: 'Super clear breakdown of custom hooks and TypeScript patterns.',
        ratedAtISO: isoFromOffset(-3 * DAY_MS + 2 * HOUR_MS),
      },
      {
        id: 'BK-2612-1019',
        offerId: 'offer-design-systems',
        skillTitle: 'SaaS Design Tokens & Tailwind v4 Systems',
        category: 'Design',
        mentorId: 'mem-aarav',
        learnerId: 'mem-priya',
        slotId: 'slot-ds-1',
        slotStartISO: slot_ds_1.startISO,
        slotEndISO: slot_ds_1.endISO,
        durationMinutes: 45,
        creditCost: 2,
        status: 'Completed',
        createdAtISO: isoFromOffset(-8 * DAY_MS),
        completedAtISO: isoFromOffset(-7 * DAY_MS + HOUR_MS),
        rating: 5,
        reviewComment: 'Loved the dark mode surface contrast checklist.',
        ratedAtISO: isoFromOffset(-7 * DAY_MS + 3 * HOUR_MS),
      },
      {
        id: 'BK-2612-1012',
        offerId: 'offer-cloud-sys',
        skillTitle: 'Cloud Architecture & System Design Review',
        category: 'Engineering',
        mentorId: 'mem-rahul',
        learnerId: 'mem-aarav',
        slotId: 'slot-cancel-hist',
        slotStartISO: slot_cancel_hist.startISO,
        slotEndISO: slot_cancel_hist.endISO,
        durationMinutes: 60,
        creditCost: 2,
        status: 'Cancelled',
        createdAtISO: isoFromOffset(-5 * DAY_MS),
        cancelledAtISO: isoFromOffset(-4 * DAY_MS - 6 * HOUR_MS),
        cancelledBy: 'learner',
        refundAmount: 2,
      },
      {
        id: 'BK-2612-1048',
        offerId: 'offer-react-arch',
        skillTitle: 'React & TypeScript Component Architecture',
        category: 'Engineering',
        mentorId: 'mem-aarav',
        learnerId: 'mem-sneha',
        slotId: 'slot-sneha-2',
        slotStartISO: slot_sneha_2.startISO,
        slotEndISO: slot_sneha_2.endISO,
        durationMinutes: 60,
        creditCost: 3,
        status: 'Upcoming',
        createdAtISO: isoFromOffset(-3 * HOUR_MS),
      },
      {
        id: 'BK-2612-1052',
        offerId: 'offer-design-systems',
        skillTitle: 'SaaS Design Tokens & Tailwind v4 Systems',
        category: 'Design',
        mentorId: 'mem-aarav',
        learnerId: 'mem-priya',
        slotId: 'slot-ds-past-live',
        slotStartISO: slot_ds_past_live.startISO,
        slotEndISO: slot_ds_past_live.endISO,
        durationMinutes: 45,
        creditCost: 2,
        status: 'Upcoming',
        createdAtISO: isoFromOffset(-10 * HOUR_MS),
      },
    ],
    transactions: [
      // Aarav Sharma Ledger (10 + 2 - 3 - 2 + 2 + 3 - 3 - 2 = 7 credits)
      {
        id: 'TXN-9001',
        memberId: 'mem-aarav',
        type: 'welcome_bonus',
        relatedSessionTitle: 'SkillSwap Starter Credit Grant',
        timestampISO: isoFromOffset(-21 * DAY_MS),
        amount: 10,
        status: 'Completed',
      },
      {
        id: 'TXN-9002',
        memberId: 'mem-aarav',
        type: 'session_earning',
        relatedBookingId: 'BK-2612-1019',
        relatedSessionTitle: 'SaaS Design Tokens & Tailwind v4 Systems',
        timestampISO: isoFromOffset(-7 * DAY_MS + HOUR_MS),
        amount: 2,
        status: 'Completed',
      },
      {
        id: 'TXN-9003',
        memberId: 'mem-aarav',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1035',
        relatedSessionTitle: 'Python Data Pipelines & Exploratory ML',
        timestampISO: isoFromOffset(-6 * DAY_MS),
        amount: -3,
        status: 'Completed',
      },
      {
        id: 'TXN-9004',
        memberId: 'mem-aarav',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1012',
        relatedSessionTitle: 'Cloud Architecture & System Design Review',
        timestampISO: isoFromOffset(-5 * DAY_MS),
        amount: -2,
        status: 'Refunded',
      },
      {
        id: 'TXN-9005',
        memberId: 'mem-aarav',
        type: 'cancellation_refund',
        relatedBookingId: 'BK-2612-1012',
        relatedSessionTitle: 'Refund: Cloud Architecture & System Design Review',
        timestampISO: isoFromOffset(-4 * DAY_MS - 6 * HOUR_MS),
        amount: 2,
        status: 'Completed',
      },
      {
        id: 'TXN-9006',
        memberId: 'mem-aarav',
        type: 'session_earning',
        relatedBookingId: 'BK-2612-1028',
        relatedSessionTitle: 'React & TypeScript Component Architecture',
        timestampISO: isoFromOffset(-3 * DAY_MS + HOUR_MS),
        amount: 3,
        status: 'Completed',
      },
      {
        id: 'TXN-9007',
        memberId: 'mem-aarav',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1041',
        relatedSessionTitle: 'Cloud Architecture & System Design Review',
        timestampISO: isoFromOffset(-14 * HOUR_MS),
        amount: -3,
        status: 'Completed',
      },
      {
        id: 'TXN-9008',
        memberId: 'mem-aarav',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1042',
        relatedSessionTitle: 'Figma Auto-Layout & Interactive Prototyping',
        timestampISO: isoFromOffset(-6 * HOUR_MS),
        amount: -2,
        status: 'Completed',
      },

      // Priya Verma Ledger (10 - 2 - 2 = 6 credits)
      {
        id: 'TXN-9301',
        memberId: 'mem-priya',
        type: 'welcome_bonus',
        relatedSessionTitle: 'SkillSwap Starter Credit Grant',
        timestampISO: isoFromOffset(-20 * DAY_MS),
        amount: 10,
        status: 'Completed',
      },
      {
        id: 'TXN-9302',
        memberId: 'mem-priya',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1019',
        relatedSessionTitle: 'SaaS Design Tokens & Tailwind v4 Systems',
        timestampISO: isoFromOffset(-8 * DAY_MS),
        amount: -2,
        status: 'Completed',
      },
      {
        id: 'TXN-9303',
        memberId: 'mem-priya',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1052',
        relatedSessionTitle: 'SaaS Design Tokens & Tailwind v4 Systems',
        timestampISO: isoFromOffset(-10 * HOUR_MS),
        amount: -2,
        status: 'Completed',
      },

      // Rahul Mehta Ledger (10 - 3 = 7 credits)
      {
        id: 'TXN-9201',
        memberId: 'mem-rahul',
        type: 'welcome_bonus',
        relatedSessionTitle: 'SkillSwap Starter Credit Grant',
        timestampISO: isoFromOffset(-16 * DAY_MS),
        amount: 10,
        status: 'Completed',
      },
      {
        id: 'TXN-9202',
        memberId: 'mem-rahul',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1028',
        relatedSessionTitle: 'React & TypeScript Component Architecture',
        timestampISO: isoFromOffset(-4 * DAY_MS),
        amount: -3,
        status: 'Completed',
      },

      // Sneha Kapoor Ledger (10 + 3 - 3 = 10 credits)
      {
        id: 'TXN-9101',
        memberId: 'mem-sneha',
        type: 'welcome_bonus',
        relatedSessionTitle: 'SkillSwap Starter Credit Grant',
        timestampISO: isoFromOffset(-25 * DAY_MS),
        amount: 10,
        status: 'Completed',
      },
      {
        id: 'TXN-9102',
        memberId: 'mem-sneha',
        type: 'session_earning',
        relatedBookingId: 'BK-2612-1035',
        relatedSessionTitle: 'Python Data Pipelines & Exploratory ML',
        timestampISO: isoFromOffset(-5 * DAY_MS + HOUR_MS),
        amount: 3,
        status: 'Completed',
      },
      {
        id: 'TXN-9103',
        memberId: 'mem-sneha',
        type: 'booking_debit',
        relatedBookingId: 'BK-2612-1048',
        relatedSessionTitle: 'React & TypeScript Component Architecture',
        timestampISO: isoFromOffset(-3 * HOUR_MS),
        amount: -3,
        status: 'Completed',
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        memberId: 'mem-aarav',
        title: 'New incoming session booking',
        message: 'Sneha Kapoor booked React & TypeScript Component Architecture (+3 credits on completion).',
        timestampISO: isoFromOffset(-3 * HOUR_MS),
        read: false,
        kind: 'booking',
      },
      {
        id: 'notif-2',
        memberId: 'mem-aarav',
        title: 'Upcoming session reminder',
        message: 'Figma Auto-Layout & Interactive Prototyping with Priya Verma starts in under 1 hour.',
        timestampISO: isoFromOffset(-35 * 60 * 1000),
        read: false,
        kind: 'booking',
      },
      {
        id: 'notif-3',
        memberId: 'mem-aarav',
        title: 'Session waiting for rating',
        message: 'Share feedback for Python Data Pipelines & Exploratory ML with Sneha Kapoor.',
        timestampISO: isoFromOffset(-5 * DAY_MS + 2 * HOUR_MS),
        read: true,
        kind: 'rating',
      },
    ],
    preferences: {
      sessionReminders: true,
      walletAlerts: true,
      weeklyDigest: false,
    },
  };
}
