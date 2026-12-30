-- ============================================================
-- V008: banners (home page main banner, managed in Admin -> Banners)
-- ============================================================
-- The website reads active banners with GET /api/banners?placement=home-hero.
-- When there is no active banner the website shows its built-in hero.

CREATE TABLE banners (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    subtitle VARCHAR(160),
    body_text VARCHAR(400),
    image_url VARCHAR(500) NOT NULL,
    mobile_image_url VARCHAR(500),
    layout VARCHAR(20) NOT NULL DEFAULT 'wide',
    cta_label VARCHAR(80),
    cta_link VARCHAR(300),
    placement VARCHAR(40) NOT NULL DEFAULT 'home-hero',
    position INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_banners_layout CHECK (layout IN ('wide', 'full'))
);

CREATE INDEX idx_banners_placement ON banners (placement, is_active, position);
