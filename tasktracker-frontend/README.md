# TaskTracker — Frontend

React frontend for Task & Time Tracking built with Vite + React.

## Tech Stack

- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **HTTP**: Axios (with JWT interceptors)
- **Charts**: Recharts (weekly bar chart)
- **Styling**: Plain CSS with CSS variables (dark theme)

## Features

- Sign up / Login with JWT auth
- Create, edit, delete tasks
- Status management: Pending → In Progress → Completed
- Real-time timer per task (start/stop)
- Live elapsed display while tracking
- Time Logs table with all sessions
- Daily summary: time tracked, task breakdown
- Weekly productivity bar chart (bonus)
- Fully responsive layout

## Setup

```bash
npm install
cp .env.example .env
# Set VITE_API_URL if backend is not on same origin
npm run dev
```

## Environment Variables

```
VITE_API_URL=http://localhost:5000/api
```

## Build for Production

```bash
npm run build
# dist/ folder is ready to deploy (Netlify, Vercel, etc.)
```

## Project Structure

```
src/
  components/      # Reusable UI (Navbar, TaskCard)
  context/         # AuthContext (global user state)
  hooks/           # useTimer (real-time elapsed)
  pages/           # Login, Signup, Tasks, TimeLogs, Summary
  utils/           # Axios instance with interceptors
```
