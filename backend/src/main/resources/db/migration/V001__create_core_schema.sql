
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V001
-- Create the complete core database schema
--
-- Based on the verified PostgreSQL 17 live schema.
--
-- Fresh database:
--   Creates all core tables, constraints, indexes and triggers.
--
-- Existing database:
--   V001 will be skipped after explicit baseline at version 001.
--
-- Reference data: V003
-- Store settings: V002
-- ============================================================


-- ============================================================
-- 1. CATEGORIES
-- ============================================================

CREATE TABLE categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT categories_name_key UNIQUE (name),
    CONSTRAINT categories_slug_key UNIQUE (slug)
);


-- ============================================================
-- 2. METAL TYPES
-- ============================================================

CREATE TABLE metal_types (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,

    CONSTRAINT metal_types_name_key UNIQUE (name)
);


-- ============================================================
-- 3. PURITIES
-- ============================================================

CREATE TABLE purities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    metal_type_id BIGINT NOT NULL,
    name VARCHAR(30) NOT NULL,
    description VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,

    CONSTRAINT purities_metal_type_id_name_key
        UNIQUE (metal_type_id, name),

    CONSTRAINT uq_purities_id_metal
        UNIQUE (id, metal_type_id),

    CONSTRAINT purities_metal_type_id_fkey
        FOREIGN KEY (metal_type_id)
        REFERENCES metal_types (id)
);


-- ============================================================
-- 4. PRODUCTS
-- ============================================================

CREATE TABLE products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id BIGINT NOT NULL,
    sku VARCHAR(100) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    short_description VARCHAR(300),
    status VARCHAR(20) DEFAULT 'active' NOT NULL,
    product_type VARCHAR(60),
    badge VARCHAR(50),

    CONSTRAINT products_sku_key UNIQUE (sku),

    CONSTRAINT products_category_id_fkey
        FOREIGN KEY (category_id)
        REFERENCES categories (id),

    CONSTRAINT products_status_check
        CHECK (status IN ('active', 'draft', 'archived'))
);


-- ============================================================
-- 5. PRODUCT VARIANTS
-- ============================================================

CREATE TABLE product_variants (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL,
    metal_type_id BIGINT NOT NULL,
    purity_id BIGINT,
    metal_colour VARCHAR(50),
    size VARCHAR(30),
    gross_weight NUMERIC(10, 3),
    net_weight NUMERIC(10, 3),
    diamond_pieces INTEGER DEFAULT 0,
    diamond_weight NUMERIC(10, 3) DEFAULT 0,
    making_charge NUMERIC(12, 2),
    selling_price NUMERIC(12, 2) NOT NULL,
    currency CHAR(3) DEFAULT 'INR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    compare_at_price NUMERIC(12, 2),
    stock INTEGER DEFAULT 0 NOT NULL,
    low_stock_threshold INTEGER DEFAULT 2 NOT NULL,
    diamond_shape VARCHAR(30),
    diamond_colour VARCHAR(10),
    diamond_clarity VARCHAR(10),

    CONSTRAINT product_variants_product_id_fkey
        FOREIGN KEY (product_id)
        REFERENCES products (id),

    CONSTRAINT product_variants_metal_type_id_fkey
        FOREIGN KEY (metal_type_id)
        REFERENCES metal_types (id),

    CONSTRAINT product_variants_purity_id_fkey
        FOREIGN KEY (purity_id)
        REFERENCES purities (id),

    CONSTRAINT fk_variant_purity_matches_metal
        FOREIGN KEY (purity_id, metal_type_id)
        REFERENCES purities (id, metal_type_id),

    CONSTRAINT product_variants_stock_check
        CHECK (stock >= 0 AND low_stock_threshold >= 0),

    CONSTRAINT uq_variant_options
        UNIQUE NULLS NOT DISTINCT (
            product_id,
            metal_type_id,
            purity_id,
            size
        )
        DEFERRABLE INITIALLY DEFERRED
);


-- ============================================================
-- 6. PRODUCT IMAGES AND VIDEOS
-- ============================================================

CREATE TABLE product_images (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL,
    variant_id BIGINT,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(250),
    display_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    media_type VARCHAR(20) DEFAULT 'IMAGE' NOT NULL,
    thumbnail_url TEXT,

    CONSTRAINT chk_product_images_media_type
        CHECK (media_type IN ('IMAGE', 'VIDEO')),

    CONSTRAINT chk_product_images_primary_image
        CHECK (media_type = 'IMAGE' OR is_primary = FALSE),

    CONSTRAINT product_images_product_id_fkey
        FOREIGN KEY (product_id)
        REFERENCES products (id),

    CONSTRAINT product_images_variant_id_fkey
        FOREIGN KEY (variant_id)
        REFERENCES product_variants (id)
);


-- ============================================================
-- 7. PRODUCT SEO
-- ============================================================

CREATE TABLE product_seo (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL,
    url_slug VARCHAR(200) NOT NULL,
    seo_title VARCHAR(100),
    meta_description VARCHAR(300),
    meta_keywords TEXT,
    canonical_url TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT product_seo_product_id_key UNIQUE (product_id),
    CONSTRAINT product_seo_url_slug_key UNIQUE (url_slug),

    CONSTRAINT product_seo_product_id_fkey
        FOREIGN KEY (product_id)
        REFERENCES products (id)
);


-- ============================================================
-- 8. PRODUCT TAGS
-- ============================================================

CREATE TABLE product_tags (
    product_id BIGINT NOT NULL,
    tag VARCHAR(60) NOT NULL,

    CONSTRAINT product_tags_pkey
        PRIMARY KEY (product_id, tag),

    CONSTRAINT product_tags_product_id_fkey
        FOREIGN KEY (product_id)
        REFERENCES products (id)
);


-- ============================================================
-- 9. UPDATED_AT FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- 10. UPDATED_AT TRIGGERS
-- ============================================================

CREATE TRIGGER trg_products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


CREATE TRIGGER trg_product_seo_updated_at
BEFORE UPDATE ON product_seo
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


-- ============================================================
-- 11. INDEXES
-- ============================================================

CREATE INDEX idx_images_product
    ON product_images (product_id);


CREATE INDEX idx_product_images_gallery
    ON product_images (product_id, display_order, id);


CREATE INDEX idx_product_tags_tag
    ON product_tags (tag);


CREATE INDEX idx_products_category
    ON products (category_id);


CREATE INDEX idx_variants_product
    ON product_variants (product_id);


-- ============================================================
-- 12. PRIMARY IMAGE UNIQUE INDEX
-- ============================================================

CREATE UNIQUE INDEX uq_product_images_one_primary
    ON product_images (product_id)
    WHERE is_primary = TRUE AND media_type = 'IMAGE';


-- ============================================================
-- END OF V001
-- ============================================================