# Deployment Guide

This guide deploys the backend (Express + PostgreSQL) to **Render** and the frontend (Vite + React) to **Vercel**, both free tiers. Railway is a drop-in alternative for the backend if you prefer it — the environment variables are identical.

## 1. Provision the database

1. In Render, create a new **PostgreSQL** instance (free tier).
2. Copy the **Internal Database URL** (for the backend service, same region) or **External Database URL** (if running the schema setup from your own machine).
3. Keep this tab open — you'll need the connection string in step 2 and 3.

## 2. Deploy the backend (Render Web Service)

1. Push your code to GitHub first (see the submission checklist below) — Render deploys from a repo.
2. In Render, create a **New Web Service** and connect your GitHub repo.
3. Settings:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free
4. Add environment variables (Render dashboard → Environment):

   ```env
   PORT=5000
   NODE_ENV=production
   DATABASE_URL=<the Postgres connection string from step 1>
   JWT_SECRET=<generate a long random string, e.g. `openssl rand -hex 32`>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=<your Vercel frontend URL, e.g. https://your-app.vercel.app>
   OVERDUE_THRESHOLD_DAYS=7
   CLOUDINARY_CLOUD_NAME=<your Cloudinary cloud name>
   CLOUDINARY_API_KEY=<your Cloudinary API key>
   CLOUDINARY_API_SECRET=<your Cloudinary API secret>
   EMAIL_FROM="Society Maintenance <noreply@example.com>"
   SMTP_HOST=<your SMTP host, e.g. smtp.gmail.com or a free-tier provider like Brevo/Resend>
   SMTP_PORT=587
   SMTP_USER=<smtp username>
   SMTP_PASS=<smtp password or app password>
   ADMIN_NAME="Society Admin"
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=<a real password you'll actually use>
   ```

   Note: `CLIENT_URL` must exactly match your deployed frontend origin or CORS will block requests.

5. Deploy. Once live, confirm the health check works:

   ```text
   https://<your-render-service>.onrender.com/api/health
   ```

6. Run the one-time setup scripts against the deployed database. Easiest from your local machine:

   ```bash
   cd backend
   DATABASE_URL="<External Database URL from step 1>" npm run setup-db
   DATABASE_URL="<External Database URL>" ADMIN_NAME="Society Admin" ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<real password> npm run create-admin
   ```

   (On Windows PowerShell, set each var with `$env:DATABASE_URL="..."` on its own line instead of inline.)

## 3. Deploy the frontend (Vercel)

1. In Vercel, **Import Project** from your GitHub repo.
2. Settings:
   - **Root directory:** `frontend`
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
3. Add environment variable:

   ```env
   VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api
   ```

4. Deploy. Once live, go back to Render and update `CLIENT_URL` to the resulting Vercel URL, then redeploy the backend so CORS allows it.

## 4. Cloudinary setup (photo uploads)

1. Create a free Cloudinary account.
2. From the dashboard, copy **Cloud name**, **API Key**, and **API Secret** into the backend environment variables above.
3. No bucket/preset configuration is required — the backend uploads directly via the Cloudinary SDK and stores only the returned secure URL.

## 5. Email setup (free tier)

Any standard SMTP provider works (Gmail with an App Password, Brevo, Resend's SMTP relay, Mailtrap for testing). Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` accordingly. If left unset, the API still functions — status changes and notices are saved, and the email step is skipped with a log line instead of failing the request.

## 6. Post-deploy smoke test

1. Register a resident account on the live frontend URL.
2. Log in as admin (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from step 2.6).
3. Raise a complaint as the resident, with a photo.
4. As admin, change its status and confirm the resident receives an email (or see the "skipped" log if SMTP isn't configured).
5. Post an important notice and confirm it's pinned to the top of the notice board.
6. Check the admin dashboard reflects updated counts.

## 7. Final URLs to include in your submission

- Hosted app: `https://<your-vercel-app>.vercel.app`
- Backend health check: `https://<your-render-service>.onrender.com/api/health`
