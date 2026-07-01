# API Documentation

This file will be completed as each backend route is implemented.

## Auth

- `GET /api/health`
- `POST /api/auth/register`
  - Body: `{ "name": "Resident Name", "email": "resident@example.com", "password": "password123" }`
  - Creates a resident account and returns `{ user, token }`
- `POST /api/auth/login`
  - Body: `{ "email": "resident@example.com", "password": "password123" }`
  - Logs in a resident or admin and returns `{ user, token }`
- `GET /api/auth/me`
  - Header: `Authorization: Bearer <token>`
  - Returns the logged-in user profile

## Complaints

- `POST /api/complaints`
  - Header: `Authorization: Bearer <resident-token>`
  - Form fields: `category`, `description`, optional image file `photo`
  - Creates an `Open` complaint and initial history record
- `GET /api/complaints/my`
  - Header: `Authorization: Bearer <resident-token>`
  - Returns the logged-in resident's complaints with history
- `GET /api/complaints/:id`
  - Header: `Authorization: Bearer <token>`
  - Resident can view own complaint; admin can view any complaint
- `GET /api/admin/complaints`
  - Header: `Authorization: Bearer <admin-token>`
  - Query filters: `category`, `status`, `dateFrom`, `dateTo`
- `PATCH /api/admin/complaints/:id/status`
  - Header: `Authorization: Bearer <admin-token>`
  - Body: `{ "status": "In Progress", "note": "Assigned to plumber" }`
  - Records status history. `Resolved` complaints are closed.
- `PATCH /api/admin/complaints/:id/priority`
  - Header: `Authorization: Bearer <admin-token>`
  - Body: `{ "priority": "High" }`

## Notices

- `GET /api/notices`
  - Header: `Authorization: Bearer <token>`
  - Returns notices ordered with important notices pinned first
- `POST /api/admin/notices`
  - Header: `Authorization: Bearer <admin-token>`
  - Body: `{ "title": "Water shutdown", "message": "Water will be unavailable from 2 PM.", "isImportant": true }`
  - Important notices trigger resident email notifications

## Dashboard And Settings

- `GET /api/admin/dashboard`
  - Header: `Authorization: Bearer <admin-token>`
  - Returns complaint counts by status, by category, and overdue count
- `GET /api/admin/settings`
  - Header: `Authorization: Bearer <admin-token>`
  - Returns overdue threshold setting
- `PATCH /api/admin/settings`
  - Header: `Authorization: Bearer <admin-token>`
  - Body: `{ "overdueThresholdDays": 7 }`
