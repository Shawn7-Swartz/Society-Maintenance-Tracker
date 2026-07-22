# Society Maintenance Tracker

A full-stack platform for apartment societies to manage resident maintenance complaints, status history, overdue issues, notices, and email updates.


## Live Deployment

- App: https://society-maintenance-tracker-eta.vercel.app
- Backend API health check: https://smt-backend-m2jt.onrender.com/api/health

Note: the backend is hosted on Render's free tier, which spins down after inactivity — the first request after a period of no traffic may take 30–60 seconds to respond while it wakes up.

## Assignment Requirements Covered

- Resident registration and login
- Admin login with role-based access
- Resident complaint creation with category, description, and optional photo
- Complaint status history with timestamp, actor, and note
- Admin complaint filters by category, status, and date
- Priority management: Low, Medium, High
- Status lifecycle: Open, In Progress, Resolved
- Configurable overdue detection
- Notice board with important pinned notices
- Email updates for status changes and important notices
- Admin dashboard with status, category, and overdue counts

## Backend Features Implemented

- JWT authentication and role checks
- PostgreSQL schema setup script
- Resident registration and login
- One-time admin creation script
- Complaint creation, listing, details, priority updates, and status updates
- Complaint history for every status change
- Overdue detection using configurable settings
- Notice board with important notices pinned first
- Email notification service with graceful local fallback when SMTP is not configured
- Admin dashboard statistics

## Project Structure

```text
backend/   Express API, database models, auth, uploads, email notifications
frontend/  React app for residents and admins
docs/      API docs, database schema, and system design write-up
```

## Local Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

The backend health check is available at:

```text
http://localhost:5000/api/health
```

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Set `VITE_API_BASE_URL` if your backend is not running at `http://localhost:5000/api`.

### Environment

1. Copy `.env.example` to `.env`.
2. Fill in database, JWT, Cloudinary, and email values.
3. Run database schema setup before using database-backed routes.
4. Start the backend API.
5. Start the frontend app after it is implemented.

### Database Schema

After setting `DATABASE_URL`, run the SQL in:

```text
backend/src/db/schema.sql
```

This creates users, complaints, complaint history, notices, and settings tables.

Or run the helper script:

```bash
cd backend
npm run setup-db
```

### Create Admin User

Public registration creates resident accounts only. To create an admin account, set these variables in `.env`:

```env
ADMIN_NAME="Society Admin"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change_this_admin_password
```

Then run:

```bash
cd backend
npm run create-admin
```

### Email Setup

Status-change and important-notice emails use SMTP values from `.env`. If SMTP is not configured, the API logs that the email was skipped and still completes the main action.

## Submission Notes

Submit a public GitHub repository on the `main` branch. Do not commit `node_modules`, `.env`, build output, editor files, or temporary files.
