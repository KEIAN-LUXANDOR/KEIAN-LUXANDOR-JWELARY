-- ============================================================
-- V009: customer accounts, address book and orders
-- ============================================================
-- Customers sign in with their own token (role CUSTOMER), separate from the admin.
-- Orders are created by POST /api/orders. Payment is not connected yet:
-- every new order starts as 'Awaiting Payment' with payment_status 'Pending'.

CREATE TABLE customers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL,            -- always saved in lower case
    phone VARCHAR(40),
    password_hash VARCHAR(100) NOT NULL,    -- BCrypt
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
    notes VARCHAR(2000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT customers_email_key UNIQUE (email),
    CONSTRAINT chk_customers_status CHECK (status IN ('active', 'blocked'))
);

CREATE TABLE customer_addresses (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    line1 VARCHAR(200) NOT NULL,
    line2 VARCHAR(200),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    zip VARCHAR(20) NOT NULL,
    country VARCHAR(80) NOT NULL,
    phone VARCHAR(40),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_customer_addresses_customer ON customer_addresses (customer_id);

-- Order numbers: KL-10001, KL-10002 …
CREATE SEQUENCE order_number_seq START WITH 10001;

CREATE TABLE orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_number VARCHAR(20) NOT NULL,
    customer_id BIGINT REFERENCES customers (id) ON DELETE SET NULL,   -- NULL = guest checkout
    email VARCHAR(254) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Awaiting Payment',
    payment_method VARCHAR(30) NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    subtotal NUMERIC(12, 2) NOT NULL,
    shipping NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total NUMERIC(12, 2) NOT NULL,
    usd_to_inr NUMERIC(12, 4),               -- exchange rate used for the prices
    ship_first_name VARCHAR(80) NOT NULL,
    ship_last_name VARCHAR(80) NOT NULL,
    ship_line1 VARCHAR(200) NOT NULL,
    ship_line2 VARCHAR(200),
    ship_city VARCHAR(100) NOT NULL,
    ship_state VARCHAR(100),
    ship_zip VARCHAR(20) NOT NULL,
    ship_country VARCHAR(80) NOT NULL,
    ship_phone VARCHAR(40),
    tracking_number VARCHAR(100),
    notes VARCHAR(2000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT orders_order_number_key UNIQUE (order_number),
    CONSTRAINT chk_orders_status CHECK (status IN ('Awaiting Payment', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded')),
    CONSTRAINT chk_orders_payment_method CHECK (payment_method IN ('card', 'paypal', 'bank-transfer')),
    CONSTRAINT chk_orders_payment_status CHECK (payment_status IN ('Pending', 'Captured', 'Refunded', 'Failed'))
);

CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE INDEX idx_orders_created ON orders (created_at DESC);

CREATE TABLE order_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products (id) ON DELETE SET NULL,
    variant_id BIGINT REFERENCES product_variants (id) ON DELETE SET NULL,
    sku VARCHAR(100),
    product_name VARCHAR(255) NOT NULL,
    metal VARCHAR(100),
    size VARCHAR(30),
    image_url VARCHAR(500),
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,      -- USD, what the customer saw
    unit_price_inr NUMERIC(12, 2),           -- the variant's INR price at the time
    line_total NUMERIC(12, 2) NOT NULL,

    CONSTRAINT chk_order_items_quantity CHECK (quantity > 0)
);

CREATE INDEX idx_order_items_order ON order_items (order_id);

-- Status history shown in Admin → Orders.
CREATE TABLE order_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL,
    note VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_events_order ON order_events (order_id);
