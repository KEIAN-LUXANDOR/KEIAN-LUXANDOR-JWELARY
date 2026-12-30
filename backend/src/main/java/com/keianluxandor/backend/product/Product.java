
package com.keianluxandor.backend.product;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.keianluxandor.backend.category.Category;

import org.hibernate.annotations.BatchSize;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/**
 * One row of the products table: one jewellery design.
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false, unique = true, length = 100)
    private String sku;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "short_description", length = 300)
    private String shortDescription;

    @Column(columnDefinition = "text")
    private String description;

    /** active = on the website, draft = hidden, archived = removed. */
    @Column(nullable = false, length = 20)
    private String status = "active";

    @Column(name = "product_type", length = 60)
    private String productType;

    @Column(length = 50)
    private String badge;

    @OneToMany(mappedBy = "product")
    @OrderBy("id ASC")
    private List<ProductVariant> variants = new ArrayList<>();

    // Load product media in batches to avoid one query per product.
    // Kept separate from the variants collection to avoid
    // Hibernate MultipleBagFetchException.
    @BatchSize(size = 50)
    @OneToMany(mappedBy = "product")
    @OrderBy("displayOrder ASC, id ASC")
    private List<ProductImage> images = new ArrayList<>();

    @OneToOne(mappedBy = "product", fetch = FetchType.LAZY)
    private ProductSeo seo;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
        name = "product_tags",
        joinColumns = @JoinColumn(name = "product_id")
    )
    @Column(name = "tag", nullable = false, length = 60)
    private Set<String> tags = new HashSet<>();

    protected Product() {
        // Required by JPA
    }

    /**
     * Factory method for creating a new product outside this package.
     */
    public static Product create() {
        return new Product();
    }

    /**
     * Update product information.
     */
    public void updateDetails(
            Category category,
            String sku,
            String name,
            String shortDescription,
            String description,
            String productType,
            String badge) {

        this.category = category;
        this.sku = sku;
        this.name = name;
        this.shortDescription = shortDescription;
        this.description = description;
        this.productType = productType;
        this.badge = badge;
    }

    /**
     * Change the status (active, draft or archived).
     */
    public void setStatus(String status) {

        if (!List.of("active", "draft", "archived").contains(status)) {
            throw new IllegalArgumentException(
                "Invalid product status: " + status
            );
        }

        this.status = status;
    }

    /**
     * Add a variant to this product.
     */
    public void addVariant(ProductVariant variant) {
        variant.setProduct(this);
        this.variants.add(variant);
    }

    /**
     * Add an image or video to this product.
     */
    public void addImage(ProductImage image) {
        image.setProduct(this);
        this.images.add(image);
    }

    /**
     * Assign SEO information to this product.
     */
    public void setSeo(ProductSeo seo) {
        this.seo = seo;

        if (seo != null) {
            seo.setProduct(this);
        }
    }

    /**
     * Replace product tags.
     */
    public void setTags(Set<String> tags) {
        this.tags.clear();

        if (tags != null) {
            this.tags.addAll(tags);
        }
    }

    public Long getId() {
        return id;
    }

    public Category getCategory() {
        return category;
    }

    public String getSku() {
        return sku;
    }

    public String getName() {
        return name;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public String getDescription() {
        return description;
    }

    /** True when the product is shown on the website (status = active). */
    public Boolean getActive() {
        return "active".equals(status);
    }

    public String getStatus() {
        return status;
    }

    public String getProductType() {
        return productType;
    }

    public String getBadge() {
        return badge;
    }

    public List<ProductVariant> getVariants() {
        return variants;
    }

    public List<ProductImage> getImages() {
        return images;
    }

    public ProductSeo getSeo() {
        return seo;
    }

    public Set<String> getTags() {
        return tags;
    }
}
