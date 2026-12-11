# Focus — Analog Study Atelier

A calm, distraction-free Pomodoro study timer, task organizer, and progress tracker built as a single deployable Vercel project with React, Vite, Vercel Serverless Functions, MongoDB Atlas, Mongoose, and Clerk Authentication.

---

## 1. Project Overview

**Focus** helps students run intentional study blocks using the Pomodoro technique, organize reading and problem-set tasks by subject, and track real study progress over the week. The interface follows the **Analog Study Atelier** aesthetic—warm Parchment (`#F2EEE6`), Graphite (`#292A28`), Olive Grey (`#858A78`), and minimal Dusty Pink (`#D99AA3`) highlights—with a Light/Dark theme toggle.

## 2. Features

- **Pomodoro Study Timer**: Focus (25m default), Short Break (5m default), and Long Break (15m default) modes with Start, Pause, Resume, Reset, timestamp-accurate countdowns across tab switches/refreshes, and optional Web Audio completion chimes.
- **Task & Subject Organization**: Create, edit, delete, filter (Pending/Completed), and complete tasks linked to custom subjects and priorities.
- **Real Study Analytics**: Today's focus time, completed focus sessions, average session duration, daily goal progress, 7-day bar chart (Recharts), and subject-wise breakdown computed directly from MongoDB `StudySession` records.
- **Settings**: Customize timer durations, daily study goal, completion sound, and Light/Dark theme.
- **Private User Accounts**: Clerk sign-up/sign-in with server-verified JWTs so every user's tasks, subjects, sessions, and settings remain private.

## 3. Technology Stack

- **Frontend**: React, Vite, Tailwind CSS v4, React Router DOM, Axios, Recharts, Lucide React, React Hook Form, Zod
- **Authentication**: Clerk (`@clerk/clerk-react` & `@clerk/backend`)
- **Backend**: Vercel Serverless Functions (`api/`)
- **Database**: MongoDB Atlas + Mongoose (`server/`)
- **Testing**: Vitest, React Testing Library, jsdom

## 4. Project Folder Structure

```text
Focus/                            # Single Vercel Project Root
├── api/                          # Vercel Serverless Functions (/api/*)
│   ├── auth/sync.ts
│   ├── tasks/
│   ├── subjects/
│   ├── sessions/
│   ├── analytics/
│   └── settings/
├── server/                       # Separate Backend Logic (DB, models, middleware, utils)
│   ├── config/database.ts
│   ├── middleware/auth.ts
│   ├── models/                   # User, Task, Subject, StudySession, UserSettings
│   └── utils/                    # http.ts, date.ts
├── client/                       # Separate React + Vite Frontend
│   ├── src/
│   │   ├── components/           # common/, layout/, ui/
│   │   ├── features/             # auth/, timer/, tasks/, subjects/, analytics/
│   │   ├── hooks/                # useTimer, useTasks, useSubjects, useAnalytics, useSettings, useAuth, useTheme, useToast
│   │   ├── pages/                # TimerPage, TasksPage, ProgressPage, SettingsPage, LoginPage, RegisterPage
│   │   ├── services/             # apiClient + domain API services
│   │   └── utils/                # time.js, sound.js, constants.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── package.json
├── tsconfig.json
├── vercel.json
└── README.md
```

## 5. Application Architecture

1. **Browser (React + Clerk)**: Users sign in through Clerk (`LoginPage` / `RegisterPage`). Clerk issues a short-lived JWT.
2. **Axios Client (`src/services/apiClient.js`)**: Automatically attaches `Authorization: Bearer <token>` to every `/api/*` request.
3. **Vercel Serverless Functions (`api/*`)**: Each file exports a handler `(req, res)` that verifies the Clerk JWT via `requireAuth`, connects to MongoDB via `connectToDatabase()`, validates the request body with Zod, and reads/writes only records matching `userId: auth.userId`.
4. **MongoDB Atlas**: Stores all `User`, `Task`, `Subject`, `StudySession`, and `UserSettings` documents.

## 6. Frontend Setup

```bash
cd client
npm install
```

## 7. MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow access from Vercel (or `0.0.0.0/0` for serverless functions).
4. Copy the connection string (`mongodb+srv://...`) into `MONGODB_URI`.

## 8. Clerk Authentication Setup

1. Create an application at [Clerk](https://clerk.com/).
2. Enable **Email/Password** (or your preferred sign-in methods).
3. Copy **Publishable Key** (`pk_...`) into `VITE_CLERK_PUBLISHABLE_KEY`.
4. Copy **Secret Key** (`sk_...`) into `CLERK_SECRET_KEY`.

## 9. Environment Variables

Create `client/.env.local` (never commit this file):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/focus?retryWrites=true&w=majority
CLERK_SECRET_KEY=sk_test_...
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

## 10. API Endpoint Documentation

All endpoints require `Authorization: Bearer <clerk_jwt>`.

- **Auth**: `POST /api/auth/sync` — Upserts the signed-in Clerk user and default settings in MongoDB.
- **Tasks**:
  - `GET /api/tasks` — List user tasks
  - `POST /api/tasks` — Create a task
  - `PUT /api/tasks/:id` — Update a task
  - `PATCH /api/tasks/:id/complete` — Toggle task completion
  - `DELETE /api/tasks/:id` — Delete a task
- **Subjects**:
  - `GET /api/subjects` — List user subjects
  - `POST /api/subjects` — Create a subject
  - `PUT /api/subjects/:id` — Update a subject
  - `DELETE /api/subjects/:id` — Delete a subject
- **Study Sessions**:
  - `GET /api/sessions` — List recent sessions
  - `GET /api/sessions/today` — List today's completed sessions
  - `POST /api/sessions` — Record a completed session (idempotent via `clientSessionKey`)
- **Analytics**:
  - `GET /api/analytics/summary` — Today's minutes, session count, average duration, daily goal progress
  - `GET /api/analytics/weekly` — Last 7 days of focus minutes
  - `GET /api/analytics/subjects` — Subject-wise focus time breakdown
- **Settings**:
  - `GET /api/settings` — Get user settings
  - `PUT /api/settings` — Update timer durations, daily goal, and sound preference

## 11. Timer Working Logic

- Remaining time is computed from `endTimeMs - Date.now()` rather than relying solely on `setInterval` ticks, keeping the countdown accurate when switching browser tabs.
- Active timer state is persisted in `localStorage` (`focus_timer_state`) so refreshing the page does not lose an in-progress session.
- Only completed `focus` sessions are sent to `POST /api/sessions`. Paused, reset, or break sessions are never recorded as study analytics.
- If a save fails due to a temporary network error, the payload is queued in `focus_pending_sessions` and retried automatically with the same `clientSessionKey` so no completed session is lost or duplicated.

## 12. Analytics Calculation Logic

- All analytics query `StudySession` where `userId === auth.userId`, `sessionType === 'focus'`, and `completed === true`.
- `tzOffset` from the browser ensures "today" and the 7-day buckets match the student's local calendar day even though Vercel servers run in UTC.
- Days with zero study time appear as `0` minutes in the weekly chart.

## 13. Local Development Commands

```bash
# From the Focus/ root directory:
npm install && npm --prefix client install
npm run dev        # Start Vite frontend (or run `vercel dev` at root for frontend + /api/*)
npm run test       # Run Vitest unit & integration tests
npm run typecheck  # Type-check api/ and server/ TypeScript files
npm run build      # Build production Vite bundle into client/dist
```

## 14. Vercel Deployment Steps

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the repository in **Vercel** (keep **Root Directory** as `./`, the project root).
3. Add the environment variables (`MONGODB_URI`, `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`) in **Project Settings → Environment Variables**.
4. Deploy. `vercel.json` builds `client/` into `client/dist` and routes `/api/*` directly to root `api/` Serverless Functions over HTTPS.
