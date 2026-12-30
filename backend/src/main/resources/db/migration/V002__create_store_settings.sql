
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V002
-- Create store settings
-- ============================================================

CREATE TABLE store_settings (
    setting_key VARCHAR(60) PRIMARY KEY,
    setting_value VARCHAR(500) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO store_settings (
    setting_key,
    setting_value
)
VALUES (
    'usd_to_inr',
    '96'
)
ON CONFLICT (setting_key) DO NOTHING;

-- ============================================================
-- END OF V002
-- ============================================================
