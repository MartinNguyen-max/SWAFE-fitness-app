# Fitness – SWAFE hand-in 2

A Next.js web app where a manager creates personal trainers, trainers create clients and workout programs, and clients see their programs. It uses the backend at <https://assignment2.swafe.dk>.

**Live app:** <https://swafe-fitness-app.vercel.app/>
**Prefix:** `g10`

## Test users

| Role             | Email                 | Password   |
| ---------------- | --------------------- | ---------- |
| Manager          | `g10_boss@fitness.dk` | `asdfQWER` |
| Personal trainer | `g10_m@fit.dk`        | `aQ`       |
| Personal trainer | `g10_w@fit.dk`        | `aZ`       |
| Client           | `g10_c1@fit.dk`       | `aA`       |
| Client           | `g10_c2@fit.dk`       | `aA`       |

## Run locally

```bash
npm install
npm run dev
```

Create `.env.local` with `API_URL=https://assignment2.swafe.dk` first. Then open <http://localhost:3000>.
