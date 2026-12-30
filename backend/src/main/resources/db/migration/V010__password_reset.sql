-- ============================================================
-- V010: forgot password / change password for customers
-- ============================================================
-- password_version goes up whenever the password changes. Customer sign-in tokens carry the version,
-- so every older sign-in (other devices, a stolen token) stops working at once.
ALTER TABLE customers ADD COLUMN password_version INTEGER NOT NULL DEFAULT 0;

-- One-time reset links. Only a SHA-256 hash of the token is stored, never the token itself.
CREATE TABLE password_reset_tokens (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT password_reset_tokens_hash_key UNIQUE (token_hash)
);

CREATE INDEX idx_password_reset_tokens_customer ON password_reset_tokens (customer_id, created_at);
