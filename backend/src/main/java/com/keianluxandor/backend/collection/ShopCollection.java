package com.keianluxandor.backend.collection;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * One row of "collections" (V012): a named group of products shown at /collections/{slug}.
 * Its products are the ones tagged {slug} (product_tags).
 */
@Entity
@Table(name = "collections")
public class ShopCollection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60, unique = true)
    private String slug;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 600)
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "seo_title", length = 100)
    private String seoTitle;

    @Column(name = "meta_description", length = 300)
    private String metaDescription;

    @Column(name = "is_active", nullable = false)
    private Boolean active = Boolean.TRUE;

    @Column(nullable = false)
    private Integer position = 0;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    protected ShopCollection() {
        // Required by JPA
    }

    public ShopCollection(String slug, CollectionRequest request) {
        this.slug = slug;
        update(slug, request);
    }

    public void update(String slug, CollectionRequest r) {
        this.slug = slug;
        this.name = r.name().trim();
        this.description = blankToNull(r.description());
        this.imageUrl = blankToNull(r.imageUrl());
        this.seoTitle = blankToNull(r.seoTitle());
        this.metaDescription = blankToNull(r.metaDescription());
        this.active = r.active() == null ? Boolean.TRUE : r.active();
        this.position = r.position() == null ? 0 : r.position();
        this.updatedAt = OffsetDateTime.now();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getImageUrl() { return imageUrl; }
    public String getSeoTitle() { return seoTitle; }
    public String getMetaDescription() { return metaDescription; }
    public Boolean getActive() { return active; }
    public Integer getPosition() { return position; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
