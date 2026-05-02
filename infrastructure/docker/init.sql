-- AI Customer Support System – Initial DB Setup
-- This file runs automatically when the PostgreSQL container starts

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For full-text search

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE ai_support TO postgres;
