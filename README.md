# SkillSwap – Peer Skill Exchange & Time-Credit Platform

> **Share Skills. Exchange Time. Grow Together.**

[![React](https://img.shields.io/badge/React-19-5146E5?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3878F6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)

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
- A responsive **Landing Page** explaining the time-credit loop, skill categories, featured mentors, and student outcomes.
- Dedicated **Sign In** and **Sign Up** pages backed by **Firebase Authentication** (Email/Password, Password Reset, and Google Sign-In) with Firestore user profile storage (`users/{uid}/public/profile` and `users/{uid}/private/info`).
- An instant **Continue as Demo Member** workflow with live member switching across five realistic student profiles.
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
- **Firebase Authentication & Account Flows**: Sign In (`Remember me`, `Forgot password?`, show/hide password toggle, Google Sign-In), Sign Up (full name, email, password strength & confirmation checks, Terms & Conditions modal), and **Continue as Demo Member**.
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
| **Authentication & Profile DB** | Firebase Auth & Cloud Firestore | Email/Password + Google Sign-In and split user profile storage |
| **State Persistence** | Browser `localStorage` | Persisting marketplace offers, bookings, ledger, and theme |

---

## 5. Application Screenshots

> Replace the placeholder paths below with captured screenshots before final submission.

| View | Preview Placeholder | Description |
| :--- | :--- | :--- |
| **Landing Page** | `![Landing Page](docs/screenshots/landing-page.png)` | Hero section, interactive 1:1 exchange preview, stats, categories, and attribution |
| **Sign In & Sign Up** | `![Authentication](docs/screenshots/auth-pages.png)` | Firebase Auth forms with validation, password toggle, and Demo Member option |
| **Dashboard Overview** | `![Dashboard Overview](docs/screenshots/dashboard-overview.png)` | KPI cards, upcoming sessions, recent ledger activity, and recommendations |
| **Skill Marketplace** | `![Skill Marketplace](docs/screenshots/marketplace.png)` | Search, filters, skill cards, and slot booking modal |
| **Credit Wallet** | `![Credit Wallet](docs/screenshots/wallet-ledger.png)` | Balance summary, color-coded ledger table, and CSV export |
| **My Sessions & Mentor Desk** | `![Sessions & Mentor Desk](docs/screenshots/sessions-mentor-desk.png)` | Segmented session tabs, 2-hour refund confirmation, and offer creation |

---

## 6. How the Application Works

1. **Entry & Access**: Visitors start on the **Landing Page** and can either **Sign In / Create Account** using Firebase Authentication or click **Continue as Demo Member** / **Explore Marketplace** to enter the workspace immediately.
2. **Role Flexibility**: Every member can act as both a **Learner** (browsing offers and booking slots) and a **Mentor** (publishing offers and completing sessions).
3. **Demo Switching**: In Demo Mode (or via the member menu), users can switch between 5 pre-seeded student accounts to inspect how bookings, wallet debits/earnings, and mentor notifications reflect across both sides of a transaction.
4. **Persistence**: Workspace offers, bookings, notifications, and ledger entries are saved in `localStorage` under `skillswap_app_state_v1`, and theme preference is stored under `skillswap_theme`. Users can restore the initial seeded dataset anytime from **Settings → Reset Demo Data**.

---

## 7. Demo Members

| Member ID | Name | Role | Department | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `mem-adarsh` | **Adarsh Sharma** | Full-Stack & Product Design Lead | Computer Science Engineering | Default demo member (`Roll No. 2601030110`) |
| `mem-ananya` | **Ananya Iyer** | Applied ML & Data Engineering Mentor | Data Science & Analytics | Offers Python Data Pipelines & ML |
| `mem-kabir` | **Kabir Mehta** | Frontend Systems & TypeScript Specialist | Software Engineering | Offers TypeScript Generics & Portfolio Reviews |
| `mem-priya` | **Priya Nair** | UI/UX & Design Systems Architect | Human-Computer Interaction | Offers Figma Auto-Layout & Prototyping |
| `mem-rohan` | **Rohan Kulkarni** | Cloud Infrastructure & Backend Engineer | Distributed Systems | Offers Cloud Architecture & Systems Lab |

---

## 8. Credit System and Booking Rules

All state transitions in `src/utils/skillswapEngine.ts` and `src/context/SkillSwapContext.tsx` enforce the following business invariants:

1. **Ledger-Derived Wallet Integrity**:
   - Every member's `Available Credits` balance is computed directly as the sum of their `WalletTransaction` records (`welcome_bonus`, `session_earning`, `booking_debit`, `cancellation_refund`).
2. **Booking Validations**:
   - **No Self-Booking**: A member cannot book their own skill offer.
   - **Sufficient Balance**: Booking requires `availableCredits >= offer.creditCost`.
   - **Open Future Slot**: Only unbooked slots scheduled in the future can be reserved; offers with 0 open slots render as **Fully Booked**.
   - **Overlap Prevention**: `checkSlotOverlap()` prevents booking any slot that overlaps an existing `Upcoming` booking where the user is either the learner or the mentor.
   - **Unique Booking IDs**: Every confirmed booking generates a collision-checked ID (`BK-2612-XXXX`).
3. **Exact 2-Hour Cancellation Refund Policy**:
   - **Learner cancels `>= 2 hours` before start time**: Full credit refund (`cancellation_refund`) is immediately credited back to the learner's wallet and the slot reopens.
   - **Learner cancels `< 2 hours` before start time**: Credits are forfeited (`refundAmount: 0`) and clearly disclosed in the confirmation dialog prior to cancellation.
   - **Mentor cancels**: The learner always receives a full credit refund regardless of timing.
4. **Completion & Rating Restrictions**:
   - **Credit Settlement**: Credits are transferred to the mentor (`session_earning`) when the mentor marks the session **Completed** on Mentor Desk.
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

### 3. Firebase Configuration (Optional for Live Accounts)
The project includes `firebase-applet-config.json` and hardened `firestore.rules` for authentication and profile storage.
- **Google Sign-In** and **Continue as Demo Member** work immediately.
- To enable **Email/Password** registration and login on your own Firebase project:
  1. Open the [Firebase Console](https://console.firebase.google.com/).
  2. Navigate to **Authentication → Sign-in method**.
  3. Enable the **Email/Password** provider and save.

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

SkillSwap builds to a static production bundle (`dist/`) ready for **Vercel**, **Netlify**, or **Firebase Hosting**.

### Deploy on Vercel
1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Use the default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy and add your deployed domain to **Firebase Console → Authentication → Settings → Authorized domains** if using Firebase Auth in production.

### Deploy Firestore Rules (Firebase CLI)
```bash
firebase deploy --only firestore:rules
```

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

- **Google AI Studio Build**: Assisted with UI/UX layout architecture, React/TypeScript component scaffolding, Tailwind CSS v4 styling refinement, Firebase Authentication integration, and documentation structuring. All business logic, booking rules, and build outputs were reviewed and verified with `tsc --noEmit` and `vite build`.

---

## 15. Known Limitations

- **Client-Side Marketplace & Ledger Storage**: Skill offers, bookings, notifications, and wallet ledger transactions are persisted in browser `localStorage` (`skillswap_app_state_v1`) rather than synchronized across separate user devices in a centralized multi-user backend.
- **Authentication Scope**: Firebase Authentication provides real user sign-in/sign-up and stores user profiles in Cloud Firestore (`users/{uid}/public/profile` and `users/{uid}/private/info`), while **Continue as Demo Member** intentionally bypasses authentication for frictionless local evaluation.
- **Email/Password Console Toggle**: Email/Password sign-up requires the Email/Password provider to be enabled in the Firebase Console; if disabled, the UI surfaces an actionable message and allows Google Sign-In or Demo Member access.
- **No Built-In Video Conferencing**: SkillSwap manages scheduling, slot availability, conflict detection, and time-credit accounting; live mentoring calls take place externally.
- **Client-Clock Dependency**: The 2-hour cancellation refund check compares `slotStartISO` against the browser's local system clock (`Date.now()`).
