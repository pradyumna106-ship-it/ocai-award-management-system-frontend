# OCAI Award Management System - Frontend

A responsive React frontend for submitting, reviewing, and managing award nominations. The application supports public award browsing, customer nomination workflows, authentication, and role-based administration.

## Features

- Browse available awards
- Register and sign in
- Submit nominations and view personal nominations
- Review and update nomination status
- Manage awards and users through an admin dashboard
- Persist authentication tokens and user details in browser local storage
- Attach the stored Bearer token to API requests
- Show user notifications for application events

## Tech Stack

- React 19
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- Sonner and React Toastify
- Vitest and Testing Library
- Docker with nginx for production serving

## Project Structure

```text
src/
├── components/       Shared and reusable UI components
├── context/          Authentication and application context
├── hooks/            Custom React hooks
├── layouts/          Public and admin page layouts
├── pages/            Route-level application pages
├── routes/           Protected and role-based routes
├── services/         Axios API client and service methods
├── tests/            Vitest and Testing Library test suites
├── utils/            Shared helper functions
├── App.jsx           Application routes
├── main.jsx          React entry point and providers
└── index.css         Global styles
```

Key admin routes are available under `/admin`, and public pages are available at `/`, `/awards`, `/login`, and `/register`. Users must be authenticated to access nomination pages, and only users with the `admin` role can access the admin area.

## Prerequisites

- Node.js 22 or later
- npm
- A running backend API
- Docker, only if you want to run the app in a container

## Backend API

The frontend sends API requests through `src/services/api.js`.

Set the backend base URL with a Vite environment variable:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Do not include `/api` in the base URL. The service methods add paths such as `/api/auth/login`, `/api/awards`, and `/api/nominations` themselves.

Create `.env` in the project root before starting the development server:

```bash
cp .env.example .env
```

If `.env.example` is not present, create `.env` manually with the value above. Vite reads environment variables at build or development-server startup, so restart the server after changing the variable.

The API client stores `ocai_token` and `ocai_user` in `localStorage` after login. It sends `ocai_token` as a Bearer token and clears the stored authentication data when the backend returns HTTP 401.

## Run Locally

1. Clone the repository:

```bash
git clone https://github.com/pradyumna106-ship-it/ocai-award-management-system-frontend.git
cd ocai-award-management-system-frontend
```

2. Install dependencies:

```bash
npm ci
```

Use `npm ci` for a clean install that follows `package-lock.json`. `npm install` can also be used while developing dependencies.

3. Configure the environment:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

4. Start the development server:

```bash
npm run dev
```

Vite prints the local address in the terminal, normally `http://localhost:5173`.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally for preview |
| `npm run lint` | Run ESLint across the project |
| `npm test` | Run the Vitest test suite once |
| `npm run test:watch` | Run tests in watch mode |

## Test and Verify

Run the test suite:

```bash
npm test
```

Run lint and a production build:

```bash
npm run lint
npm run build
```

A successful build produces static files in `dist/`. Preview the build locally with:

```bash
npm run preview
```

## Run with Docker

The Docker image builds the React application and serves the static output through nginx.

Build the image:

```bash
docker build --build-arg VITE_API_BASE_URL=http://localhost:5000 -t ocai-award-management-frontend .
```

Run the container:

```bash
docker run --rm -p 8080:80 ocai-award-management-frontend
```

Open `http://localhost:8080`.

For a deployed frontend, set `VITE_API_BASE_URL` to the publicly reachable backend URL when building the Docker image. This variable is compiled into the frontend because Vite environment variables are embedded at build time.

## Deployment

### Static hosting

Build the application:

```bash
npm run build
```

Deploy the contents of `dist/` to a static host. The host must rewrite unknown paths to `index.html` so React Router can handle routes such as `/awards` and `/admin/nominations`.

The included `vercel.json` provides this rewrite configuration for Vercel.

### Docker/nginx

The included `Dockerfile` and `nginx.conf` build the app and configure nginx to serve `index.html` for client-side routes.
