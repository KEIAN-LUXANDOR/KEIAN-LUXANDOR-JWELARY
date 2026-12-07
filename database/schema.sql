
-- =========================================
-- KEIAN LUXANDOR DATABASE
-- TABLE 1: CATEGORIES
-- =========================================

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE 2: METAL TYPES
-- =========================================

CREATE TABLE IF NOT EXISTS metal_types (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE
);

-- =========================================
-- TABLE 3: PURITIES
-- =========================================

CREATE TABLE IF NOT EXISTS purities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    metal_type_id BIGINT NOT NULL
        REFERENCES metal_types(id),
    name VARCHAR(30) NOT NULL,
    description VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE (metal_type_id, name)
);

-- =========================================
-- TABLE 4: PRODUCTS
-- =========================================

CREATE TABLE IF NOT EXISTS products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id BIGINT NOT NULL
        REFERENCES categories(id),
    sku VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    short_description VARCHAR(300),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE 5: PRODUCT VARIANTS
-- =========================================

CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL
        REFERENCES products(id),
    metal_type_id BIGINT NOT NULL
        REFERENCES metal_types(id),
    purity_id BIGINT
        REFERENCES purities(id),
    metal_colour VARCHAR(50),
    size VARCHAR(30),
    gross_weight NUMERIC(10,3),
    net_weight NUMERIC(10,3),
    diamond_pieces INTEGER DEFAULT 0,
    diamond_weight NUMERIC(10,3) DEFAULT 0,
    making_charge NUMERIC(12,2),
    selling_price NUMERIC(12,2) NOT NULL,
    currency CHAR(3) DEFAULT 'INR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE 6: PRODUCT IMAGES
-- =========================================

CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL
        REFERENCES products(id),
    variant_id BIGINT
        REFERENCES product_variants(id),
    image_url TEXT NOT NULL,
    alt_text VARCHAR(250),
    display_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE
);

-- =========================================
-- TABLE 7: PRODUCT SEO
-- =========================================

CREATE TABLE IF NOT EXISTS product_seo (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL UNIQUE
        REFERENCES products(id),
    url_slug VARCHAR(200) NOT NULL UNIQUE,
    seo_title VARCHAR(100),
    meta_description VARCHAR(300),
    meta_keywords TEXT,
    canonical_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_products_category
ON products(category_id);

CREATE INDEX IF NOT EXISTS idx_variants_product
ON product_variants(product_id);

CREATE INDEX IF NOT EXISTS idx_images_product
ON product_images(product_id);
