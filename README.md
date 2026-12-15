# SkillSwap – Peer Skill Exchange & Time-Credit Platform

> **Share Skills. Exchange Time. Grow Together.**

[![React](https://img.shields.io/badge/React-19-5146E5?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3878F6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![LocalStorage](https://img.shields.io/badge/Persistence-LocalStorage-16A36A?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

**Built by Adarsh Sharma · Roll No. 2601030110**

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [Application Screenshots](#5-application-screenshots)
6. [How the Application Works](#6-how-the-application-works)
7. [Demo Members](#7-demo-members)
8. [Credit System and Booking Rules](#8-credit-system-and-booking-rules)
9. [Installation and Setup Instructions](#9-installation-and-setup-instructions)
10. [How to Run Locally](#10-how-to-run-locally)
11. [Deployment Instructions](#11-deployment-instructions)
12. [Live Demo](#12-live-demo)
13. [Student Information](#13-student-information)
14. [AI Tools Used](#14-ai-tools-used)
15. [Known Limitations](#15-known-limitations)

---

## 1. Project Overview

**SkillSwap** is a peer-to-peer skill exchange and time-credit mentorship web application designed for students and campus communities. Instead of exchanging money for tutoring or relying on informal favors, members earn **time credits** by teaching sessions in their areas of strength and spend those credits to book 1:1 sessions with peers in other disciplines.

The platform includes:
- A responsive **Landing Page** explaining the time-credit loop, skill categories, featured mentors, and student outcomes with a direct **Continue as Demo Member** entry point.
- An instant **Select Demo Member** header switcher allowing frictionless evaluation across four student profiles (**Aarav Sharma**, **Priya Verma**, **Rahul Mehta**, and **Sneha Kapoor**) with zero login required.
- A full SaaS **Application Dashboard** featuring Overview, Skill Marketplace, Credit Wallet, My Sessions, Mentor Desk, Community Leaderboard, Settings, and persistent Light/Dark mode.

---

## 2. Problem Statement

Students frequently have strong practical expertise in specific subjects (such as React, Python ML, Figma, or cloud architecture) while struggling to find structured, affordable mentorship in complementary skills. Existing solutions fall short in two ways:
- **Commercial tutoring platforms** introduce financial barriers for students.
- **Informal peer study groups** lack scheduling safeguards, overlap prevention, cancellation accountability, and a fair record of time contributed versus time received.

SkillSwap solves this by replacing monetary fees with a deterministic **time-credit ledger**, enforcing conflict-free slot reservations, and providing a transparent **2-hour cancellation refund policy**.

---

## 3. Key Features

### Module 1: Dashboard Overview (`OverviewPage`)
- Dynamic time-of-day greeting personalized to the active member (`Good morning / afternoon / evening, {Name}!`).
- Four real-time KPI cards with tabular numerals: **Available Credits**, **Active Bookings**, **Sessions Completed**, and **Skills Offered**.
- Upcoming sessions feed, recent wallet activity preview, recommended open skills, popular mentors, and quick action shortcuts.

### Module 2: Skill Marketplace (`MarketplacePage` & `SkillDetailModal`)
- Real-time search across skill titles, descriptions, categories, and mentor names.
- Category filter controls (`All`, `Engineering`, `Design`, `Data & AI`, `Product & Career`, `Languages`), Experience Level filter (`Beginner`, `Intermediate`, `Advanced`), and sorting (`Highest Rated`, `Lowest Credits`, `Highest Credits`, `Most Slots Open`).
- Interactive offer detail modal displaying learning outcomes, mentor info, selectable future time slots, live schedule conflict detection, wallet balance validation, and a distinct **Fully Booked** disabled state when no open slots remain.

### Module 3: Credit Wallet & Ledger (`WalletPage`, `WalletCard`, `TransactionTable`)
- Real-time **Available Credits**, **Total Credited**, and **Net Spent** summary derived directly from the transaction ledger.
- Chronological ledger table with unique transaction IDs (`TXN-XXXX`), booking references, timestamps, status indicators, and color-coded credit inflows (green) vs. deductions (red).
- Filterable transaction views (`All Activity`, `Earnings`, `Bookings`, `Refunds`) and working **Export CSV** download (`skillswap-ledger-{member}.csv`).

### Module 4: My Sessions (`SessionsPage` & `SessionCard`)
- Segmented status tabs (`All`, `Upcoming`, `Completed`, `Cancelled`) with live counts.
- Detailed session cards displaying unique Booking IDs (`BK-2612-XXXX`), counterpart mentor/learner, scheduled date and time, credit cost, and status.
- Cancellation confirmation modal dynamically calculating whether the session meets the **2-hour advance refund rule** before confirming.
- One-time **Rate Mentor** modal (1–5 stars + optional feedback) restricted strictly to completed sessions attended by the learner.

### Module 5: Mentor Desk (`MentorDeskPage` & `CreateOfferModal`)
- **Publish New Offer** modal with validated title, category, experience level, duration, credit cost, description, outcomes, and a dynamic date/time slot builder.
- **My Skill Offers** management to pause/activate offers or append new availability slots.
- **Incoming & Upcoming Sessions** table allowing mentors to **Mark Completed** (settling earned credits into the mentor's wallet) or cancel with an automatic full refund to the learner.
- **Completed Teaching Sessions** archive showing earned credits and received ratings.

### Supporting Capabilities
- **Select Demo Member Workspace**: Switch instantaneously between four demo members from the top header dropdown to test learner and mentor workflows without any sign-in barrier.
- **Community Leaderboard**: Live mentor standings ranked by sessions taught, credits earned, and average rating.
- **Notifications Popover & Light/Dark Theme**: Real-time activity notifications with unread count and a LocalStorage-persisted Light/Dark theme switcher.

---

## 4. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | React 19 + TypeScript | Component architecture and strict domain typing |
| **Build Tool** | Vite 8 | Fast development server and production bundling (`dist/`) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Design tokens, responsive grid, and `@custom-variant dark` |
| **Typography** | Plus Jakarta Sans, DM Sans, JetBrains Mono | Display hierarchy, readable UI copy, and tabular numerals |
| **Icons** | Lucide React | Consistent UI iconography |
| **State Persistence** | Browser `localStorage` | Persisting demo members, offers, bookings, ratings, ledger, and theme |

---

## 5. Application Screenshots

> Replace the placeholder paths below with captured screenshots before final submission.

| View | Preview Placeholder | Description |
| :--- | :--- | :--- |
| **Landing Page** | `![Landing Page](docs/screenshots/landing-page.png)` | Hero section, interactive 1:1 exchange preview, stats, categories, and Continue as Demo Member CTA |
| **Dashboard Overview** | `![Dashboard Overview](docs/screenshots/dashboard-overview.png)` | KPI cards, upcoming sessions, recent ledger activity, and recommendations |
| **Skill Marketplace** | `![Skill Marketplace](docs/screenshots/marketplace.png)` | Search, filters, 12 skill cards, and slot booking modal |
| **Credit Wallet** | `![Credit Wallet](docs/screenshots/wallet-ledger.png)` | Balance summary, color-coded ledger table, and CSV export |
| **My Sessions & Mentor Desk** | `![Sessions & Mentor Desk](docs/screenshots/sessions-mentor-desk.png)` | Segmented session tabs, 2-hour refund confirmation, and offer creation |

---

## 6. How the Application Works

1. **Entry & Access**: Visitors start on the **Landing Page** and click **Continue as Demo Member** or **Explore Marketplace** to enter the workspace directly without creating an account or logging in.
2. **Role Flexibility**: Every member can act as both a **Learner** (browsing offers and booking slots) and a **Mentor** (publishing offers and completing sessions).
3. **Demo Switching**: Using the **Select Demo Member** dropdown in the top header, users can switch between 4 pre-seeded demo members to inspect how bookings, wallet debits/earnings, and mentor notifications reflect across both sides of a transaction.
4. **Persistence**: Workspace demo members, offers, bookings, ratings, notifications, and ledger entries are saved in `localStorage` under `skillswap_app_state_v1`, and theme preference is stored under `skillswap_theme`. Users can restore the initial seeded dataset anytime from **Settings → Reset Demo Data**.

---

## 7. Demo Members

| Member ID | Name | Role | Department | Starting Grant |
| :--- | :--- | :--- | :--- | :--- |
| `mem-aarav` | **Aarav Sharma** | Full-Stack & Design Systems Lead | Computer Science Engineering | 10 credits |
| `mem-priya` | **Priya Verma** | UI/UX & Product Communication Architect | Human-Computer Interaction | 10 credits |
| `mem-rahul` | **Rahul Mehta** | Cloud Infrastructure & Systems Engineer | Distributed Systems | 10 credits |
| `mem-sneha` | **Sneha Kapoor** | Applied ML & Product Strategy Mentor | Data Science & Analytics | 10 credits |

---

## 8. Credit System and Booking Rules

All state transitions in `src/utils/skillswapEngine.ts` and `src/context/SkillSwapContext.tsx` enforce the following business invariants:

1. **Ledger-Derived Wallet Integrity**:
   - Every new member starts with **10 starter credits** (`welcome_bonus`).
   - Every member's `Available Credits` balance is computed directly as the sum of their `WalletTransaction` records (`welcome_bonus`, `session_earning`, `booking_debit`, `cancellation_refund`).
2. **Offer & Booking Validations**:
   - **Credit Cost Bounds**: Offer credit costs are strictly validated between **1 and 5 credits**.
   - **Future Slot Requirement**: Creating an offer requires at least one valid future time slot.
   - **No Self-Booking**: A member cannot book their own skill offer.
   - **Maximum 3 Active Bookings**: Learners can hold at most **3 active (`Upcoming`) bookings** simultaneously.
   - **Sufficient Balance**: Booking requires `availableCredits >= offer.creditCost`.
   - **Open Future Slot**: Only unbooked slots scheduled in the future can be reserved; offers with 0 open slots render as **Fully Booked**.
   - **Overlap Prevention**: `checkSlotOverlap()` prevents booking any slot that overlaps an existing `Upcoming` booking where the user is either the learner or the mentor.
   - **Unique Booking IDs**: Every confirmed booking generates a collision-checked ID (`BK-2612-XXXX`).
3. **Exact 2-Hour Cancellation Refund Policy**:
   - **Learner cancels `>= 2 hours` before start time**: Full (`100%`) credit refund (`cancellation_refund`) is immediately credited back to the learner's wallet and the slot reopens.
   - **Learner cancels `< 2 hours` before start time**: A **50% credit refund, rounded down** (`Math.floor(creditCost * 0.5)`), is returned to the learner's wallet and the slot reopens.
   - **Mentor cancels**: The learner always receives a full credit refund regardless of timing.
   - **Completed sessions**: Completed sessions cannot be cancelled.
4. **Completion & Rating Restrictions**:
   - **Start-Time Guard & Credit Settlement**: A mentor can mark a session **Completed** only on or after its scheduled start time, at which point credits are transferred to the mentor (`session_earning`).
   - **One-Time Learner Ratings**: Only `Completed` sessions can be rated, strictly once, and only by the learner who attended. Submitting a rating updates the offer's average rating and mentor leaderboard score.

---

## 9. Installation and Setup Instructions

### Prerequisites
- **Node.js** `v18+` (recommended `v20+`)
- **npm** `v9+`

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/skillswap.git
cd skillswap
```

### 2. Install Dependencies
```bash
npm install
```

---

## 10. How to Run Locally

```bash
# Start the Vite development server on port 3000
npm run dev

# Run TypeScript type verification
npm run lint

# Create a production build in dist/
npm run build

# Preview the production build locally
npm run preview
```

Open `http://localhost:3000` in your browser.

---

## 11. Deployment Instructions

SkillSwap builds to a static production bundle (`dist/`) ready for **Vercel**, **Netlify**, or **GitHub Pages**.

### Deploy on Vercel
1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Use the default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy.

---

## 12. Live Demo

- **Live Demo URL**: `https://your-skillswap-demo-url.vercel.app` *(Placeholder — replace after deployment)*

---

## 13. Student Information

| Field | Details |
| :--- | :--- |
| **Student Name** | Adarsh Sharma |
| **Roll Number** | `2601030110` |
| **Project Title** | SkillSwap – Peer Skill Exchange & Time-Credit Platform |

---

## 14. AI Tools Used

- **Google AI Studio Build**: Assisted with UI/UX layout architecture, React/TypeScript component scaffolding, Tailwind CSS v4 styling refinement, and documentation structuring. All business logic, booking rules, and build outputs were reviewed and verified with `tsc --noEmit` and `vite build`.

---

## 15. Known Limitations

- **Client-Side Storage**: Demo members, offers, bookings, ratings, notifications, and wallet ledger transactions are persisted in browser `localStorage` (`skillswap_app_state_v1`) rather than synchronized across separate devices in a backend database.
- **Demo Account Model**: Per the problem specification, the app opens directly via **Continue as Demo Member** and the header **Select Demo Member** switcher without user login or password-based authentication.
- **No Built-In Video Conferencing**: SkillSwap manages scheduling, slot availability, conflict detection, and time-credit accounting; live mentoring calls take place externally.
- **Client-Clock Dependency**: The 2-hour cancellation refund check compares `slotStartISO` against the browser's local system clock (`Date.now()`).
