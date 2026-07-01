# Database Schema

The database uses PostgreSQL. The executable schema is available at:

```text
backend/src/db/schema.sql
```

## users

- `id UUID PRIMARY KEY`
- `name VARCHAR(120) NOT NULL`
- `email VARCHAR(255) NOT NULL UNIQUE`
- `password_hash TEXT NOT NULL`
- `role user_role NOT NULL DEFAULT 'resident'`
- `created_at TIMESTAMPTZ NOT NULL`

## complaints

- `id UUID PRIMARY KEY`
- `resident_id UUID REFERENCES users(id)`
- `category VARCHAR(80) NOT NULL`
- `description TEXT NOT NULL`
- `photo_url TEXT`
- `status complaint_status DEFAULT 'Open'`
- `priority complaint_priority DEFAULT 'Medium'`
- `created_at TIMESTAMPTZ NOT NULL`
- `updated_at TIMESTAMPTZ NOT NULL`
- `resolved_at TIMESTAMPTZ`

## complaint_history

- `id UUID PRIMARY KEY`
- `complaint_id UUID REFERENCES complaints(id)`
- `actor_id UUID REFERENCES users(id)`
- `old_status complaint_status`
- `new_status complaint_status NOT NULL`
- `note TEXT`
- `created_at TIMESTAMPTZ NOT NULL`

## notices

- `id UUID PRIMARY KEY`
- `title VARCHAR(160) NOT NULL`
- `message TEXT NOT NULL`
- `is_important BOOLEAN DEFAULT FALSE`
- `created_by UUID REFERENCES users(id)`
- `created_at TIMESTAMPTZ NOT NULL`

## settings

- `id INTEGER PRIMARY KEY DEFAULT 1`
- `overdue_threshold_days INTEGER NOT NULL DEFAULT 7`
