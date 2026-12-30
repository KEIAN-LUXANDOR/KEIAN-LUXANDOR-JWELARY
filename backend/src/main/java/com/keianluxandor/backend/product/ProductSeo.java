
package com.keianluxandor.backend.product;

import jakarta.persistence.*;

@Entity
@Table(name = "product_seo")
public class ProductSeo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false, unique = true)
    private Product product;

    @Column(name = "url_slug", nullable = false, unique = true, length = 250)
    private String urlSlug;

    @Column(name = "seo_title", length = 250)
    private String seoTitle;

    @Column(name = "meta_description", columnDefinition = "TEXT")
    private String metaDescription;

    @Column(name = "meta_keywords", columnDefinition = "TEXT")
    private String metaKeywords;

    @Column(name = "canonical_url", length = 500)
    private String canonicalUrl;

    protected ProductSeo() {
        // Required by JPA
    }

    /**
     * Factory method for creating a new SEO record.
     */
    public static ProductSeo create() {
        return new ProductSeo();
    }

    /**
     * Assign product to this SEO record.
     */
    public void setProduct(Product product) {
        this.product = product;
    }

    /**
     * Update SEO details.
     */
    public void updateDetails(
            String urlSlug,
            String seoTitle,
            String metaDescription,
            String metaKeywords,
            String canonicalUrl) {

        this.urlSlug = urlSlug;
        this.seoTitle = seoTitle;
        this.metaDescription = metaDescription;
        this.metaKeywords = metaKeywords;
        this.canonicalUrl = canonicalUrl;
    }

    // Getters

    public Long getId() {
        return id;
    }

    public Product getProduct() {
        return product;
    }

    public String getUrlSlug() {
        return urlSlug;
    }

    public String getSeoTitle() {
        return seoTitle;
    }

    public String getMetaDescription() {
        return metaDescription;
    }

    public String getMetaKeywords() {
        return metaKeywords;
    }

    public String getCanonicalUrl() {
        return canonicalUrl;
    }
}
