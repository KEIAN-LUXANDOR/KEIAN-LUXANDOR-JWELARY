# Database relationships

> **Last updated:** 23 Dec 2026  
> **Database version:** Flyway V019  
> **Sources:** Flyway migrations V001–V006 and current backend product entities and Admin Product service.

Related: [Database tables and rules](database-tables.md) · [Database architecture](database-architecture.md)

## 1. Entity relationship diagram

This diagram shows how the current database tables are connected.

```mermaid
erDiagram
    categories ||--o{ products : contains
    products ||--o{ product_variants : has
    metal_types ||--o{ product_variants : uses
    metal_types ||--o{ purities : defines
    purities |o--o{ product_variants : grades
    products ||--o{ product_images : has
    product_variants |o--o{ product_images : optionally_shows
    products ||--|| product_seo : has
    products ||--o{ product_tags : has

    categories {
        bigint id PK
        varchar name
        varchar slug
    }

    metal_types {
        bigint id PK
        varchar name
    }

    purities {
        bigint id PK
        bigint metal_type_id FK
        varchar name
    }

    products {
        bigint id PK
        bigint category_id FK
        varchar sku
        varchar name
        varchar status
    }

    product_variants {
        bigint id PK
        bigint product_id FK
        bigint metal_type_id FK
        bigint purity_id FK
        numeric metal_weight
        numeric diamond_weight
        numeric selling_price
        integer stock
    }

    product_images {
        bigint id PK
        bigint product_id FK
        bigint variant_id FK
        varchar media_type
        text image_url
        text thumbnail_url
        integer display_order
        boolean is_primary
    }

    product_seo {
        bigint id PK
        bigint product_id FK
        varchar url_slug
    }

    product_tags {
        bigint product_id PK, FK
        varchar tag PK
    }

    store_settings {
        varchar setting_key PK
        text setting_value
    }
```

**Relationship notation:**

- `||` = exactly one.
- `o|` = zero or one.
- `o{` = zero or many.
- One product can have multiple variants, images and tags.
- `store_settings` is independent of the product tables.

## 2. Relationship explanations

| Relationship | Meaning | Example |
|---|---|---|
| categories → products | One category contains many products. | Rings → Promise Ring |
| products → product_variants | One product can have multiple variants. | Same ring in 14K and 18K |
| metal_types → product_variants | Each variant uses one metal type. | Yellow Gold |
| metal_types → purities | Each metal has its own purities. | Gold → 9K, 14K, 18K |
| purities → product_variants | A variant uses a purity belonging to its metal. | 18K Yellow Gold |
| products → product_images | One product can have multiple images and videos. | Product gallery |
| product_variants → product_images | A media record can optionally belong to a specific variant. | Rose Gold photo |
| products → product_seo | A product has its associated SEO record. | Product URL slug |
| products → product_tags | A product can have multiple tags. | `new-arrivals`, `gifts` |
| store_settings | Stores independent application settings. | Currency settings |

## 3. Metal and purity relationship

A variant must not combine a metal type with a purity belonging to another metal.

Examples:

- 18K Yellow Gold — valid.
- 14K Rose Gold — valid.
- 925 Silver — valid.
- 925 Rose Gold — invalid.

```mermaid
flowchart TD
    A["Product variant"] --> B["Select metal type"]
    B --> C["Select purity"]
    C --> D{"Does purity belong to selected metal?"}
    D -->|Yes| E["Valid variant"]
    D -->|No| F["Reject invalid combination"]
```

The database enforces the metal-purity matching rule.

## 4. Product variant weight structure

The current database uses two separate weight fields.

| Field | Meaning | Unit |
|---|---|---|
| `metal_weight` | Weight of gold or silver used in the variant. | Grams (g) |
| `diamond_weight` | Total diamond weight in the variant. | Carats (ct) |

The old `gross_weight` and `net_weight` columns were removed through Flyway V006.

### Weight and price calculation flow

```mermaid
flowchart TD
    A["Product variant"] --> B["Metal weight (grams)"]
    A --> C["Diamond weight (carats)"]
    B --> D["Metal rate calculation"]
    C --> E["Diamond rate calculation"]
    D --> F["Product price calculation"]
    E --> F
    F --> G["Selling price"]
```

These weights feed the price calculation. The central rates (gold 24K, 925 silver, diamond per carat, gold and silver making charge per gram) are rows in `store_settings`, not linked by foreign key: when a `CALCULATED` variant is saved, the backend copies the rates it used into the variant's snapshot columns (Flyway V007). Rates changing later does not change saved variants.

## 5. Product lifecycle and deletion rules

### Product lifecycle diagram

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Archived: Archive
    Archived --> Active: Restore
    Archived --> PermanentlyDeleted: Permanent delete
    Active --> PermanentlyDeleted: Permanent delete
    PermanentlyDeleted --> [*]
```

### 5.1 Archive product

API:

`DELETE /api/admin/products/{id}`

- Changes `products.status` to `archived`.
- Does not delete the product row.
- Variants, media records, SEO and tags remain in the database.
- The customer shop hides archived products.
- The Admin Product API continues to show archived products.

### 5.2 Restore archived product

API:

`PUT /api/admin/products/{id}/restore`

- Only an archived product can be restored.
- Changes `products.status` back to `active`.
- Preserves variants, weights, pricing, stock, media records, SEO and tags.
- A product that is not archived cannot be restored using this endpoint.

### 5.3 Permanently delete product

API:

`DELETE /api/admin/products/{id}/permanent`

The backend permanently deletes the product and its associated database records.

### Permanent deletion order

```mermaid
flowchart TD
    A["Start permanent deletion"] --> B["Delete product_images"]
    B --> C["Delete product_seo"]
    C --> D["Delete product_tags"]
    D --> E["Delete product_variants"]
    E --> F["Delete products"]
    F --> G["Transaction completed"]
```

All these deletions run inside a database transaction.

Important rules:

- Related product records are deleted before the main product row.
- Shared records in `categories`, `metal_types` and `purities` are not deleted.
- Permanent deletion cannot be reversed using the restore endpoint.
- Actual image and video files are not deleted from external storage. Only their database records and metadata are removed.
- External media storage and physical file deletion are not implemented yet.

### 5.4 Delete an individual image or video

API:

`DELETE /api/admin/products/{productId}/media/{mediaId}`

- Deletes the selected product media record.
- Does not delete the product.
- Other media records remain.
- Removes database metadata only, not an actual file stored externally.

## 6. Store settings

The `store_settings` table is independent of product relationships.

It stores application-level settings as key-value records.

Examples of planned settings include:

- Currency conversion settings.
- Metal rate configuration.
- Other store-wide configuration values.

The table was introduced through Flyway migration V002.

## 7. Planned future relationships

The following relationships are planned for future customer, order and administration functionality. They are not part of the currently implemented database structure.

```mermaid
erDiagram
    customers ||--o{ addresses : has
    customers ||--o{ orders : places
    orders ||--o{ order_items : contains
    product_variants ||--o{ order_items : purchased_as
    orders ||--o{ payments : has
    customers ||--o{ wishlist_items : saves
    products ||--o{ wishlist_items : appears_in
```

Planned entities:

- `customers`
- `addresses`
- `orders`
- `order_items`
- `payments`
- `wishlist_items`
- `admin_users` with roles such as Owner, Manager and Staff.

These tables and relationships must be introduced through future database migrations.

## 8. Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version; documented products and product SEO. |
| 8 Dec 2026 | Added product tags and archive rules. |
| 9 Dec 2026 | Added Mermaid relationship diagram. |
| 10 Dec 2026 | Documented product images and videos; added metal-purity matching rule. |
| 11 Dec 2026 | Clarified product deletion and lifecycle rules. |
| 14 Dec 2026 | Documented independent store settings. |
| 15 Dec 2026 | Updated for Flyway V006, metal and diamond weight fields, permanent deletion and lifecycle diagrams. |
| 17 Dec 2026 | Described how `store_settings` pricing rates relate to variant price snapshots (V007). |
