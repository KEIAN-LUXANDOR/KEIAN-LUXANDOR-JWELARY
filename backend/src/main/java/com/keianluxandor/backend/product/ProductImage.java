
package com.keianluxandor.backend.product;

import jakarta.persistence.*;

@Entity
@Table(name = "product_images")
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variant_id")
    private ProductVariant variant;

    // Stores either an image URL or a video URL.
    // The existing database column name is retained for compatibility.
    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "alt_text", length = 250)
    private String altText;

    @Column(name = "display_order")
    private Integer displayOrder = 0;

    @Column(name = "is_primary")
    private Boolean primary = false;

    // Supported values: IMAGE and VIDEO.
    @Column(name = "media_type", nullable = false, length = 20)
    private String mediaType = "IMAGE";

    // Optional preview image URL, mainly for videos.
    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    protected ProductImage() {
        // Required by JPA
    }

    /**
     * Factory method for creating a new product media record.
     */
    public static ProductImage create() {
        return new ProductImage();
    }

    /**
     * Assign product to this media record.
     */
    public void setProduct(Product product) {
        this.product = product;
    }

    /**
     * Update product media details.
     */
    public void updateDetails(
            ProductVariant variant,
            String imageUrl,
            String altText,
            Integer displayOrder,
            Boolean primary,
            String mediaType,
            String thumbnailUrl) {

        this.variant = variant;
        this.imageUrl = imageUrl;
        this.altText = altText;
        this.displayOrder = displayOrder != null ? displayOrder : 0;
        this.primary = primary != null ? primary : false;
        this.mediaType = mediaType != null
                ? mediaType.trim().toUpperCase()
                : "IMAGE";
        this.thumbnailUrl = thumbnailUrl;
    }

    // Getters

    public Long getId() {
        return id;
    }

    public Product getProduct() {
        return product;
    }

    public ProductVariant getVariant() {
        return variant;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getAltText() {
        return altText;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public Boolean getPrimary() {
        return primary;
    }

    public String getMediaType() {
        return mediaType;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }
}
