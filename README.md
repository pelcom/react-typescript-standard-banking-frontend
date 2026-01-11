# GoldMediaLab Banking Frontend (React + TypeScript + Vite + Tailwind)

Implements the required UI flows from the assessment spec (dashboard, transfer, exchange, transactions with filters/pagination) and consumes the Go backend API.

## Prereqs
- Node.js 18+ (or 20+ recommended)
- Backend running (default: http://localhost:8080)

## Setup
```bash
cp .env.example .env
npm install
npm run dev
```

Open: http://localhost:5173

## Auth
- Register or log in; the API returns a JWT token.
- The app stores the token in localStorage and sends it as `Authorization: Bearer <token>`.

## Notes
- Transfer supports recipient lookup by **email** or **username** (uses `/users/email/{email}` and `/users/username/{username}`), or you can paste a `to_account_id` directly.
- Exchange uses `/transactions/exchange/quote` for transparent converted amount + rate, then confirms with `/transactions/exchange`.
- Balances auto-refresh and will also update in near real-time via the `/ws/balances` WebSocket when supported by your backend.
