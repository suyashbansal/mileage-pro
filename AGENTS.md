# Agent Instructions for Mileage Pro

## Commands
- **Dev server**: `npm run dev` (runs on http://localhost:3000)
- **Build**: `npm run build`
- **Type check**: `npx tsc --noEmit`
- **Lint**: `npm run lint`

## Architecture
- **Tech stack**: Next.js 15 (App Router), TypeScript, Tailwind CSS, better-sqlite3
- **Database**: SQLite (mileage.db) with tables: users, vehicles, expenses
- **Authentication**: Phone number + OTP (hardcoded as 1234 for now)
- **Features**: Vehicle management, expense tracking, mileage calculation
- **API routes**: `/api/auth/*`, `/api/vehicles/*`, `/api/expenses/*`, `/api/mileage/*`

## Code Style
- Use TypeScript with proper types (avoid `any` where possible)
- Follow existing component patterns (check similar files before adding new ones)
- Use Tailwind CSS for styling (utility-first approach)
- API routes use headers `x-user-id` for authentication
- Database queries use prepared statements with better-sqlite3
- Keep UI simple and user-friendly with tooltips for non-tech-savvy users
- Use Indian English (e.g., "Mobile Number", "₹" for currency, "Kilometer")
