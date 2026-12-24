# TeamBoard Web

![CI](https://github.com/<your-username>/teamboard-web/actions/workflows/ci.yml/badge.svg)

React front end for **TeamBoard**, a small project-management app. It talks to the Laravel REST API in [teamboard-api](https://github.com/<your-username>/teamboard-api).

## Features

- Log in with a token from the API, session restored on page refresh
- Protected routes (redirect to the login page when logged out)
- Projects list with debounced search and pagination
- Project details page with a task list, status filter and pagination
- Create, edit and delete projects and tasks with validated forms (server errors shown per field)
- Change a task's status instantly with an optimistic update that rolls back on failure
- Buttons shown or hidden by role (admin, manager, member). The API still enforces the real permissions.

## Tech stack

React 18, TypeScript, Vite, React Router, TanStack Query, Axios, Tailwind CSS, Vitest and React Testing Library, Cypress.

## Getting started

Requirements: Node 20 or newer, and the [teamboard-api](https://github.com/<your-username>/teamboard-api) running (for example at `http://teamboard-api.test`).

```bash
git clone https://github.com/<your-username>/teamboard-web.git
cd teamboard-web

npm install
cp .env.example .env        # on Windows PowerShell: copy .env.example .env
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_URL` in `.env` if your API runs at another address, and make sure that address allows this origin in its CORS settings.

### Demo accounts

All use the password `password123`:

- `admin@example.com`
- `manager@example.com`
- `member@example.com`

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run the linter |
| `npm test` | Run unit and component tests once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run cy:open` | Open Cypress (needs the API and `npm run dev` running) |
| `npm run cy:run` | Run Cypress end-to-end tests headless |

## Project structure

```
src/
  api/          Axios client and API functions
  components/   Layout, ProtectedRoute, Modal, forms
  context/      AuthContext (current user and token)
  hooks/        useDebounce
  lib/          Permissions, error helpers, task options
  pages/        Login, Projects, Project details
  types/        Shared TypeScript types
cypress/e2e/    End-to-end tests
```

## Testing

- **Unit tests:** permission helpers and the `useDebounce` hook
- **Component tests:** the login flow and the projects page (including role-based buttons), with the API layer mocked
- **End-to-end tests:** Cypress drives a real browser against the real API (log in, create a project, add a task, check role restrictions)

## Design notes

- Server state lives in TanStack Query (caching, loading and error states, invalidation after mutations). Only the current user lives in React context.
- The Axios client adds the bearer token to every request and logs the user out on a 401 response.
- The token is stored in `localStorage` for simplicity. For production, Sanctum's cookie-based SPA authentication with HttpOnly cookies is safer against XSS.
