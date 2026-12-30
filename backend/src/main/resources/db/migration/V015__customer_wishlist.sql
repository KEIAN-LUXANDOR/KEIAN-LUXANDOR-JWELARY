-- The wishlist (hearts) of a signed-in customer, so it is the same on every device.
CREATE TABLE customer_wishlist_items (
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT customer_wishlist_items_pkey PRIMARY KEY (customer_id, product_id)
);
