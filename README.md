# Fitness – SWAFE hand-in 2

A Next.js web app where a manager creates personal trainers, trainers create clients and workout programs, and clients see their programs. It uses the backend at <https://assignment2.swafe.dk>.

**Live app:** <https://swafe-fitness-app.vercel.app/>
**Prefix:** `g10`

## Test users

| Role | Email | Password |
| --- | --- | --- |
| Manager | `g10_boss@fitness.dk` | `asdfQWER` |
| Personal trainer | `g10_m@fit.dk` | `aQ` |
| Personal trainer | `g10_w@fit.dk` | `aZ` |
| Client | `g10_c1@fit.dk` | `aA` |
| Client | `g10_c2@fit.dk` | `aA` |

## Server and client components

- **Server components** fetch the data on the server: all pages and layouts, e.g. [app/trainer/clients/page.tsx](app/trainer/clients/page.tsx), plus `Navbar`, `ExerciseTable`, `ProgramList` and `MyTrainer` in [components/](components/).
- **Client components** (`"use client"`) are only used where the browser is needed: the forms (e.g. [components/ExerciseForm.tsx](components/ExerciseForm.tsx)), the edit popups, the delete buttons, the open/close trainer cards and the active navbar link.
- **Server actions** in [lib/actions.ts](lib/actions.ts) handle all changes (create, edit, delete).

## Run locally

```bash
npm install
npm run dev
```

Create `.env.local` with `API_URL=https://assignment2.swafe.dk` first. Then open <http://localhost:3000>.
