# Decision log

Every important choice we make is written here with the date and the reason. Newest at the bottom.

---

### D1 – Group number and prefix (2026-11-20)

**Decision:** Group `10`, prefix `g10` (same as hand-in 1).
**Result:** The manager login is `g10_boss@fitness.dk`. See the user table in [hand-in-2.md](hand-in-2.md#using-the-api).

### D2 – Framework: Next.js with the App Router (2026-11-20)

**Decision:** Use the newest Next.js with the App Router (the `app/` folder).
**Why:** The assignment requires Next.js with server and client components. Server components only exist in the App Router. It is also what we used in lesson 9.

### D3 – Styling: Tailwind CSS (2026-11-20)

**Decision:** Tailwind CSS.
**Why:** It is the default in `create-next-app`, and it was used in lesson 9 and in the rick-and-morty project, so it is already familiar.

### D4 – Package manager: npm (2026-11-20)

**Decision:** npm.
**Why:** It is installed by default and works without extra setup on Vercel and for whoever unzips the submission.
**Considered:** pnpm (taught in the lectures). It is faster, saves disk space and is stricter about undeclared imports. Those advantages are small for a project this size, so we kept npm (2026-11-20).

### D5 – Authentication: JWT in an httpOnly cookie (2026-11-20)

**Decision:** The login form calls a server action. The server action gets the JWT from the backend and saves it in an httpOnly cookie. Server components read the cookie and call the backend.
**Why:** The goal is "what the assignment requires, as simply as possible".
- With `localStorage` (like the Angular hand-in), only client components can read the token. Then all data fetching has to happen in the browser, and we would have almost no real server components. That breaks the requirement.
- NextAuth/Auth.js (used in the lesson 9 tutorial) needs more setup than we need.
- A cookie needs only a few lines of code with `cookies()` from `next/headers`.

**Alternatives rejected:** localStorage, NextAuth.

### D6 – Route protection in layouts (2026-11-20)

**Decision:** Each role section (`/manager`, `/trainer`, `/client`) has a `layout.tsx` that calls `requireRole(...)`. That function redirects to `/login` if the user is not logged in or has the wrong role.
**Why:** It is easy to understand. We do not need `proxy.ts` (called `middleware.ts` before Next.js 16) for an assignment of this size.

### D7 – Documentation lives in `docs/` (2026-11-20)

**Decision:** All markdown documentation goes into `docs/`. The original `hand-in-1.md` (format reference) was moved to `docs/reference/`. The empty `Readme.md` was deleted.
**Why:** `create-next-app` refuses to run in a folder that contains files, but a `docs/` folder is allowed. `create-next-app` creates its own `README.md`.

### D8 – Repetitions *or* time for exercises (2026-11-20)

**Decision:** The add-exercise form has a choice of "Repetitions" or "Time". Only the chosen field is filled in; the other is sent as `""` (time) or `0` (repetitions). *Updated 2026-11-23:* sending `null` failed with "The Time field is required" – the backend requires both fields, so we copy how its seeded data does it.
**Why:** The assignment says "number of repetitions **or** the time". The backend has both fields (`repetitions: int`, `time: string`).
**Display:** The table shows `time` if it is set, otherwise `repetitions`. The backend's own seeded data sometimes has `repetitions: 0` together with a time, or `time: ""` together with repetitions.

### D9 – `cacheComponents` turned off (2026-11-20)

**Decision:** We removed `cacheComponents: true` and `partialPrefetching: true` from the `next.config.ts` that `create-next-app` generated.
**Why:** With `cacheComponents`, every page that reads cookies (all our pages) must be wrapped in its own `<Suspense>`, or the build fails. Our data is per user and must never be cached, so the feature gives us nothing and only adds complexity.

### D10 – No list of trainers for the manager (F2.2 dropped) (2026-11-20) – *replaced by D15*

**Decision:** The manager page only has the "create trainer" form.
**Why:** F2.2 was optional. `GET /api/Users` returns the users of **every** group (111 users when tested), and `UserDto` has no group field, so we cannot reliably show only our own trainers.

### D11 – `loading.tsx` only inside the role folders (`/manager`, `/trainer`, `/client`) (2026-11-20)

**Decision:** There is no `app/loading.tsx` in the root. There is one in `app/trainer/` and one in `app/client/`.
**Why:** A root `loading.tsx` wraps the role layouts in Suspense. The page then starts streaming before `requireRole()` runs, so the auth redirect turns into a client-side redirect (status 200) instead of a real HTTP 307. With the loading files below the layouts, the auth redirects are real 307s, and the data pages still get a loading state.

### D12 – Expired token -> `/logout` route handler (2026-11-20)

**Decision:** If the backend answers `401`, `apiFetch()` redirects to `/logout`. That is a route handler (`app/logout/route.ts`) that deletes the cookie and redirects to `/login`.
**Why:** A server component is not allowed to change cookies, but a route handler is. Without this, an expired cookie would make every page fail.

### D13 – One shared "create user" form and action (2026-11-20)

**Decision:** The manager and the trainer use the same `CreateUserForm` and `createUser()` action. The action decides the account type from the logged-in user's role: a manager creates a `PersonalTrainer`, and a trainer creates a `Client` with `personalTrainerId` set to their own id.
**Why:** Less code. The browser cannot choose the account type, so a trainer cannot create another trainer by changing the form.

### D14 – Git commits (2026-11-20)

**Decision:** Commits are made with the user's own git identity, with no extra co-author lines. `AGENTS.md` (generated automatically by `next dev` for AI coding tools) is in `.gitignore`.

### D15 – Manager sees a list of trainers, filtered by the "g10_" prefix (2026-11-23)

**Decision:** The manager page lists our group's trainers and has the create form underneath. A trainer belongs to our group if their email starts with `g10_`, so new trainer emails **must** start with `g10_` (checked in `createUser()`). Clicking a trainer opens it (a `Collapsible`) and shows their clients, found in `GET /api/Users` by `personalTrainerId` (the manager may not call `/api/Users/Clients`).
**Why:** `GET /api/Users` returns every group's users with no group field (see D10). The seeded users already use the prefix, so the prefix is the simplest reliable filter.

### D16 – Deleting trainers, clients, programs and exercises (2026-11-23)

**Decision:** One `DeleteButton` (asks with `confirm()`) is used with four server actions:
- `deleteTrainer()` (manager): only our `g10_` trainers, and only when they have no clients. For a trainer with clients, clicking Delete shows a message explaining why instead of asking for confirmation. The backend refuses it too (database error 500, tested 2026-11-30).
- `deleteClient()` (trainer only): deletes the client's workout programs first, then the client. *Updated 2026-11-30:* the manager can't delete clients any more – the backend doesn't let the manager delete programs, so the client's programs would be left behind.
- `deleteProgram()` (trainer): own programs only; the backend also deletes the exercises.
- `deleteExercise()` (trainer): only exercises in the trainer's own programs.

**Why:** Every action checks on the server that the thing belongs to the user or our group, so a changed request can't delete another group's data. Blocking trainers with clients, and deleting a client's programs with the client, means nothing is left pointing to a deleted user.

### D17 – Forms keep their values after an error (2026-11-23)

**Decision:** Forms submit through `onSubmit` + `startTransition` (`components/useFormAction.ts`) instead of `<form action>`. Create forms are cleared only after a success.
**Why:** React clears a `<form action>` after every submit, also when the server returned an error, so the user had to type everything again.

### D18 – Email validation (2026-11-23)

**Decision:** Emails must look like `name@domain.tld` (`lib/validation.ts`). The browser checks it with a `pattern`, and `createUser()` checks it again on the server.
**Why:** `type="email"` alone accepts addresses like `martin@l`.

### D19 – Edit everything that can be created (2026-11-23)

**Decision:** The manager can edit trainers, and the trainer can edit clients, programs (including which client it belongs to) and exercises. Edit forms open in a popup (`EditDialog`, a native `<dialog>`) with the current values, and close after saving. The create and edit forms are the same components (`ProgramForm`, `ExerciseForm`, `UserNameEmailFields`).
**Why:** Shows more of the API and makes the app usable – before, a typo meant deleting and recreating. One form per thing means the same validation everywhere.

### D20 – Account page and change password (2026-11-23)

**Decision:** `/account` (click your name in the top bar) shows your details and lets trainers and clients change their password; it needs the current password and the new one twice. The manager has no account page – the top bar just shows "Manager", and `/account` redirects to `/manager`.
**Why:** The backend only supports changing your own password, with the old password. A trainer can't reset a client's password, and for the manager it answers "Cannot change password for managers" (tested 2026-11-30).

### D21 – Clients see their trainer, trainers see each client's programs (2026-11-23)

**Decision:** Clients get a "Your personal trainer" card (`GET /api/Users/Trainer`). Trainers can click a client to see the client's programs (`GET /api/WorkoutPrograms/client/{id}`) and create a new program for that client with the client pre-selected.

### D22 – Making the app hard to break (2026-11-23)

**Decision:**
- Every server action checks the role and ownership (own client / own program / our group's trainer) before changing anything, and validates every field (`lib/validation.ts`): lengths from the backend's DTOs, valid emails, passwords of 4–60 characters, sets 1–50, repetitions 1–500, a time must contain a number.
- The forms use the same limits as HTML attributes (`maxLength`, `min`, `max`, `pattern`), so most mistakes are caught before sending.
- Pages show a 404 page for invalid ids (`/trainer/programs/abc`), ids that don't exist, and things that belong to someone else (`parseId()`, `apiFetchOrNotFound()`, ownership checks).
- Every page also calls `requireRole()`. Layouts and pages render at the same time, so without it a page could call the backend with the wrong role before the layout's redirect.
- Backend messages are translated where they are unclear ("Email address all ready registered" -> "This email is already in use.", "No match" -> "Your current password is wrong.").
**Why:** The browser checks can be bypassed and the backend accepts almost anything, so the server actions are the real protection.

### D23 – No exercise library (2026-11-23)

**Decision:** `POST /api/Exercises`, `GET /api/Exercises` and `/unassigned` are not used.
**Why:** Tested: exercises created that way get `personalTrainerId: null`, so they never appear in the trainer's lists again. See [api.md](api.md).

