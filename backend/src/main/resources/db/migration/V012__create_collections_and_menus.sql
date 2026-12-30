-- ============================================================
-- V012: collections and website menus (Admin -> Collections, Admin -> Menus)
-- ============================================================
-- A collection is a named group of products shown at /collections/<slug>.
-- Products belong to a collection through product_tags (tag = collection slug), the same tag
-- the website already reads with GET /api/products?tag=<slug>.

CREATE TABLE collections (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug VARCHAR(60) NOT NULL,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(600),
    image_url VARCHAR(500),
    seo_title VARCHAR(100),
    meta_description VARCHAR(300),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT collections_slug_key UNIQUE (slug),
    CONSTRAINT chk_collections_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE INDEX idx_collections_active ON collections (is_active, position);

-- The website's menus, edited in Admin -> Menus: 'main' (top menu and phone menu) and 'footer'.
-- items holds the whole menu as JSON (menus -> columns -> links). No row = the website's built-in menu.
CREATE TABLE site_menus (
    menu_key VARCHAR(20) PRIMARY KEY,
    items JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_site_menus_key CHECK (menu_key IN ('main', 'footer'))
);
