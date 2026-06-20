# Database Schema & Query Optimization

ZipLink utilizes a PostgreSQL relational schema for transactional integrity, and Redis for high-density caching and click queuing.

---

## 1. Schema Tables Definition

### Table: `users`
Tracks authenticated administrators.
- `id` (UUID): Primary key, auto-generated.
- `email` (VARCHAR 255): Unique, index-linked email.
- `password_hash` (VARCHAR 255): Salted bcrypt password.
- `created_at` (TIMESTAMP): Creation date.

### Table: `urls`
Maps short codes to destinations.
- `id` (UUID): Primary key, auto-generated.
- `short_code` (VARCHAR 50): Unique code, indexed for redirection.
- `original_url` (TEXT): Long target URL destination.
- `user_id` (UUID): References `users(id)` ON DELETE SET NULL.
- `expiration_date` (TIMESTAMP): Optional expiry timestamp.
- `created_at` (TIMESTAMP): Creation date.

### Table: `analytics`
Captures visit records.
- `id` (UUID): Primary key.
- `url_id` (UUID): References `urls(id)` ON DELETE CASCADE.
- `timestamp` (TIMESTAMP): Click timestamp.
- `ip_address` (VARCHAR 45): IP address (supports IPv4/IPv6 length).
- `country` (VARCHAR 100): Geolocation resolution.
- `device` (VARCHAR 100): Client platform type (Mobile, Tablet, Desktop).

---

## 2. Database Indexes & Query Optimizations

### Redirection Index (`idx_urls_short_code`)
- **Statement**: `CREATE UNIQUE INDEX idx_urls_short_code ON urls(short_code);`
- **Why**: Redirection is the hottest read path. A unique index guarantees $O(1)$ B-Tree index scan lookups when retrieving original destinations.

### Dashboard Index (`idx_urls_user_id`)
- **Statement**: `CREATE INDEX idx_urls_user_id ON urls(user_id);`
- **Why**: Speeds up retrieval of links owned by a specific user when loading their dashboard.

### Telemetry Index (`idx_analytics_url_id_timestamp`)
- **Statement**: `CREATE INDEX idx_analytics_url_id_timestamp ON analytics(url_id, timestamp DESC);`
- **Why**: Speeds up analytical group-by calculations and time-range filters when graphing click telemetry.
