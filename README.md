# GoldMediaLab Banking Frontend

React 19 + TypeScript + Vite + Tailwind UI for a mini banking platform. This frontend consumes a RESTful API that implements double-entry ledger accounting, account balances, and transaction history.

Backend deployment: https://standard-banking.netlify.app/

## What this app delivers
- Authentication flows (register, login, session restore) with JWT stored in localStorage
- Dashboard with USD/EUR balances, ledger vs. balance self-check, and last 5 transactions
- Transfer form with recipient lookup (email, username, or account id) and confirmation dialog
- Exchange form with quote-based rate display, countdown to expiration, and confirmation dialog
- Transaction history with filtering, pagination, and a receipt-style details modal
- Loading states and API error messages across all data-fetching views
- Real-time balance updates via WebSocket when the backend exposes `/ws/balances`

## Live backend
- Base URL: `https://standard-banking.netlify.app/`
- Set `VITE_API_BASE_URL` to this value to point the frontend at the deployed backend.

## Tech stack
- React 19 + TypeScript
- Vite for dev/build
- Tailwind CSS for styling
- React Router for navigation
- TanStack React Query for data fetching and caching
- Zustand for auth state

## Setup
Prereqs:
- Node.js 18+ (20+ recommended)
- Backend running locally or use the deployed backend URL

Steps:
```bash
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Environment configuration
`VITE_API_BASE_URL` in `.env` controls the API target.

Example:
```bash
VITE_API_BASE_URL=https://standard-banking.netlify.app
```

## User management approach
This frontend uses **registration** (Option A from the spec). On successful registration, the backend creates two accounts for each user:
- 1 USD account with a $1000.00 opening balance
- 1 EUR account with a 500.00 opening balance

## Core user flows
### 1) Authentication
- `POST /auth/register` creates a user and returns a JWT.
- `POST /auth/login` returns a JWT for existing users.
- `GET /auth/me` is called on app load to validate the token and populate the header.
- Token is stored in localStorage under `goldmedialab_token`.

### 2) Accounts and balances
- `GET /accounts` shows current balances for all user accounts.
- Accounts with `is_system=true` are excluded from UI selects.
- The dashboard displays `difference` to highlight ledger vs. balance drift.
- `GET /accounts/self-check` provides per-account reconciliation shown on the dashboard.

### 3) Transfers (same currency)
- `POST /transactions/transfer`
- The form supports recipient lookup by:
  - `GET /users/email/:email`
  - `GET /users/username/:username`
  - or direct `to_account_id`
- Validation ensures a positive amount with max 2 decimals.
- A confirmation dialog is required before submission.
- A `client_request_id` is generated for idempotency support.

### 4) Exchanges (USD <-> EUR)
- `POST /transactions/exchange/quote` for rate + converted amount
- `POST /transactions/exchange` to confirm the exchange
- The form requires a fresh quote before enabling the confirm action.
- Exchange rate shown to the user (fixed by backend: 1 USD = 0.92 EUR)
- Countdown shows quote expiration time and automatically clears invalid quotes.

### 5) Transaction history
- `GET /transactions?type=&page=&limit=`
- Filter by type (transfer, exchange) and paginate results
- Clicking a row opens a receipt modal with full details (rate, fees, ids, metadata)

## Real-time updates (nice-to-have)
If the backend exposes a WebSocket endpoint, balances update live on the dashboard:
- `ws(s)://<host>/ws/balances?token=<jwt>`
- Incoming balance events patch the cached `accounts` query.

## Data integrity and precision (as presented in the UI)
- All monetary inputs are validated client-side to 2 decimal places
- The frontend treats the backend as the source of truth for final balances
- Errors returned by the API are shown directly to the user

## Key files and modules
- `src/api/client.ts`: fetch wrapper with error parsing and base URL handling
- `src/services/*`: typed API calls for auth, accounts, transactions, users
- `src/pages/*`: route-level views (dashboard, transactions, auth)
- `src/components/*`: UI pieces (forms, lists, modals, layout)
- `src/store/authStore.ts`: JWT + user state with persistence

## Available scripts
- `npm run dev` - start development server
- `npm run build` - build for production
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

## Notes and assumptions
- The backend enforces double-entry ledger rules and balance synchronization.
- The UI expects account balances and ledger self-check to be accurate per backend.
- If the WebSocket endpoint is not available, the app still functions with manual refreshes and query invalidation after mutations.
