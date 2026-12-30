-- The shopping bag of a signed-in customer, so it is the same on every device.
-- One row per product + metal + size ('' = no size). Prices are never stored: the website shows today's price.
CREATE TABLE customer_cart_items (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    metal VARCHAR(100) NOT NULL DEFAULT '',
    size VARCHAR(30) NOT NULL DEFAULT '',
    qty INTEGER NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT customer_cart_items_line_key UNIQUE (customer_id, product_id, metal, size),
    CONSTRAINT chk_customer_cart_items_qty CHECK (qty BETWEEN 1 AND 20)
);
