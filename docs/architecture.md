# Architecture

This describes how the app is built. Update it when the structure changes.

## Tech stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 16.4 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Package manager | npm |
| Hosting | Vercel |
| Backend | <https://assignment2.swafe.dk> (external, not ours) |

The reasons for the choices are in [decisions.md](decisions.md).

## Server vs. client components

The assignment requires both. The rule we follow:

- **Server components (default)**: all pages, layouts and the `Navbar`. They read the JWT from the cookie and call the backend directly on the server with `apiFetch()`. The browser never sees the token.
- **Client components (`"use client"`)**: only where we need interactivity or browser state:
  - `LoginForm`, `CreateUserForm`, `EditUserForm`, `ProgramForm`, `ExerciseForm`, `ChangePasswordForm` – use `useActionState` (via `useFormAction`) to show errors, success messages and a pending state
  - `ExerciseForm` also uses `useState` to switch between "Repetitions" and "Time"
  - `NavLink` – uses `usePathname()` to highlight the active link
  - `app/error.tsx` – error boundaries must be client components
- **Server actions (`"use server"`, in `lib/actions.ts`)**: the forms submit to them. An action validates the input, calls the backend, and then calls `revalidatePath()` or `redirect()`.

## Authentication flow

```
LoginForm (client) ──submit──> login() server action
                                 │ POST /api/Users/login
                                 │ save the jwt in the httpOnly cookie "token" (24 h)
                                 └ redirect to the role's start page

Role layout (server) ──> requireRole() in lib/auth.ts
                           │ read cookie "token", decode the JWT payload
                           │ not logged in        -> redirect("/login")
                           └ wrong role           -> redirect(own start page)

apiFetch() gets 401 ──> redirect("/logout") ──> cookie deleted ──> /login

Log out button ──> logout() server action ──> cookie deleted ──> /login
```

The JWT is only decoded, not verified. That is fine here, because the backend verifies the token on every request anyway.

## Folder structure

```
fitness-app/
├─ app/
│  ├─ layout.tsx               root layout: Navbar + <main>
│  ├─ page.tsx                 "/" -> redirects to the role's start page or /login
│  ├─ error.tsx                error boundary (client)
│  ├─ not-found.tsx            404 page (unknown URL, invalid id, someone else's data)
│  ├─ login/page.tsx           F1
│  ├─ account/                 trainer + client: own details + change password
│  ├─ logout/route.ts          route handler: deletes the cookie (used on 401)
│  ├─ manager/
│  │  ├─ layout.tsx            requireRole("Manager")
│  │  ├─ loading.tsx
│  │  └─ page.tsx              F2 trainers (open one to see its clients; edit, delete) + create trainer
│  ├─ trainer/
│  │  ├─ layout.tsx            requireRole("PersonalTrainer")
│  │  ├─ loading.tsx
│  │  ├─ clients/page.tsx      F3 list + create client (+ edit, delete)
│  │  ├─ clients/[id]/page.tsx one client: details + their programs (extra)
│  │  └─ programs/
│  │     ├─ page.tsx           F4.1 list of programs
│  │     ├─ new/page.tsx       F4.2 create program
│  │     └─ [id]/page.tsx      F4.3 + F5 program details + add exercise
│  └─ client/
│     ├─ layout.tsx            requireRole("Client")
│     ├─ loading.tsx
│     └─ programs/
│        ├─ page.tsx           F6.1 list (redirects when there is only one)
│        └─ [id]/page.tsx      F6.2 program details
├─ components/
│  ├─ Navbar.tsx               server – links depend on role
│  ├─ NavLink.tsx              client – active link
│  ├─ LoginForm.tsx            client
│  ├─ CreateUserForm.tsx       client – used by both manager and trainer
│  ├─ EditUserForm.tsx         client – edit name/email (in an EditDialog)
│  ├─ UserFields.tsx           name + email inputs shared by create/edit
│  ├─ ProgramForm.tsx          client – create and edit program
│  ├─ ExerciseForm.tsx         client – add and edit exercise (reps/time toggle)
│  ├─ ChangePasswordForm.tsx   client
│  ├─ EditDialog.tsx           client – "Edit" button + popup (<dialog>)
│  ├─ MyTrainer.tsx            server – "Your personal trainer" card for clients
│  ├─ DeleteButton.tsx         client – confirm() + any bound delete action
│  ├─ Collapsible.tsx          client – open/close panel (manager's trainer list)
│  ├─ useFormAction.ts         client hook – forms keep their values after an error
│  ├─ ExerciseTable.tsx        server – the Exercise/Description/Sets/Reps-time table
│  ├─ ProgramList.tsx          server – program cards, used by trainer and client
│  └─ ui.tsx                   Card, Field, FormMessage + shared Tailwind classes
├─ lib/
│  ├─ api.ts                   apiFetch() – base URL + Bearer token, error messages
│  ├─ auth.ts                  getSession(), requireRole(), homePath()
│  ├─ actions.ts               server actions: login, logout, create/update/delete for users, programs and exercises, changePassword
│  ├─ users.ts                 the manager's view of our group's trainers and clients
│  ├─ validation.ts            email rule and the g10 prefix
│  └─ types.ts                 TypeScript types matching the DTOs in api.md
├─ docs/                       all project documentation
└─ participants.txt
```

## Route overview

| Route | Role | Requirement |
| --- | --- | --- |
| `/login` | public | F1 |
| `/manager` | Manager | F2.1, F2.2 (+ extra: each trainer's clients, edit/delete trainer) |
| `/trainer/clients` | PersonalTrainer | F3 |
| `/trainer/clients/[id]` | PersonalTrainer | extra: a client's programs |
| `/account` | PersonalTrainer, Client | extra: own details, change password |
| `/trainer/programs` | PersonalTrainer | F4.1 |
| `/trainer/programs/new` | PersonalTrainer | F4.2 |
| `/trainer/programs/[id]` | PersonalTrainer | F4.3, F5 |
| `/client/programs` | Client | F6.1 |
| `/client/programs/[id]` | Client | F6.2 |

## Design

Light theme: white cards with a soft shadow on a light grey (slate) background, dark high-contrast text, and one indigo accent for buttons, links, badges, the active menu item and the reps/time column. The top bar is white and stays at the top when scrolling. The font is Outfit. (A dark theme was tried first, but it was too hard to read.) All shared styles are in `components/ui.tsx`. Tables are used for trainers, clients and exercises, and cards for programs.
