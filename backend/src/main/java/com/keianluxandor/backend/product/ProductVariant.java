
package com.keianluxandor.backend.product;

import java.math.BigDecimal;
import java.time.Instant;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.keianluxandor.backend.metal.MetalType;
import com.keianluxandor.backend.metal.Purity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * One row of the product_variants table.
 */
@Entity
@Table(name = "product_variants")
public class ProductVariant {

    public static final String PRICE_MODE_CALCULATED = "CALCULATED";
    public static final String PRICE_MODE_MANUAL = "MANUAL";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "metal_type_id", nullable = false)
    private MetalType metalType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purity_id")
    private Purity purity;

    @Column(name = "metal_colour", length = 50)
    private String metalColour;

    @Column(length = 30)
    private String size;

    @Column(name = "metal_weight", precision = 10, scale = 3)
    private BigDecimal metalWeight;

    @Column(name = "diamond_pieces")
    private Integer diamondPieces;

    @Column(name = "diamond_weight", precision = 10, scale = 3)
    private BigDecimal diamondWeight;

    @Column(name = "making_charge", precision = 12, scale = 2)
    private BigDecimal makingCharge;

    @Column(name = "selling_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal sellingPrice;

    @Column(name = "compare_at_price", precision = 12, scale = 2)
    private BigDecimal compareAtPrice;

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(name = "low_stock_threshold", nullable = false)
    private Integer lowStockThreshold = 2;

    @Column(name = "diamond_shape", length = 30)
    private String diamondShape;

    @Column(name = "diamond_colour", length = 10)
    private String diamondColour;

    @Column(name = "diamond_clarity", length = 10)
    private String diamondClarity;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 3)
    private String currency = "INR";

    @Column(name = "is_active")
    private Boolean active = true;

    // ========================================================
    // PRICING MODE
    // ========================================================

    @Column(name = "price_calculation_mode", nullable = false, length = 20)
    private String priceCalculationMode = PRICE_MODE_CALCULATED;

    // ========================================================
    // METAL PRICING SNAPSHOT
    // ========================================================

    @Column(name = "base_metal_rate_per_gram", precision = 12, scale = 4)
    private BigDecimal baseMetalRatePerGram;

    @Column(name = "metal_purity_multiplier", precision = 5, scale = 4)
    private BigDecimal metalPurityMultiplier;

    @Column(name = "metal_rate_per_gram", precision = 12, scale = 4)
    private BigDecimal metalRatePerGram;

    @Column(name = "metal_cost", precision = 12, scale = 2)
    private BigDecimal metalCost;

    // ========================================================
    // DIAMOND PRICING SNAPSHOT
    // ========================================================

    @Column(name = "diamond_rate_per_carat", precision = 12, scale = 4)
    private BigDecimal diamondRatePerCarat;

    @Column(name = "diamond_cost", precision = 12, scale = 2)
    private BigDecimal diamondCost;

    // ========================================================
    // MAKING CHARGE SNAPSHOT
    // ========================================================

    @Column(name = "making_charge_rate_per_gram", precision = 12, scale = 4)
    private BigDecimal makingChargeRatePerGram;

    @Column(name = "calculated_making_charge", precision = 12, scale = 2)
    private BigDecimal calculatedMakingCharge;

    // ========================================================
    // CALCULATED TOTAL AND TIMESTAMP
    // ========================================================

    @Column(name = "calculated_total", precision = 12, scale = 2)
    private BigDecimal calculatedTotal;

    @Column(name = "pricing_calculated_at")
    private Instant pricingCalculatedAt;

    protected ProductVariant() {
        // Required by JPA
    }

    /**
     * Factory method for creating a new variant.
     * New variants use calculated pricing by default.
     */
    public static ProductVariant create() {
        return new ProductVariant();
    }

    /**
     * Assign this variant to a product.
     */
    public void setProduct(Product product) {
        this.product = product;
    }

    /**
     * Update variant information.
     */
    public void updateDetails(
            MetalType metalType,
            Purity purity,
            String metalColour,
            String size,
            BigDecimal metalWeight,
            Integer diamondPieces,
            BigDecimal diamondWeight,
            BigDecimal makingCharge,
            BigDecimal sellingPrice,
            BigDecimal compareAtPrice,
            Integer stock,
            Integer lowStockThreshold,
            String diamondShape,
            String diamondColour,
            String diamondClarity,
            String currency) {

        this.metalType = metalType;
        this.purity = purity;
        this.metalColour = metalColour;
        this.size = size;
        this.metalWeight = metalWeight;
        this.diamondPieces = diamondPieces;
        this.diamondWeight = diamondWeight;
        this.makingCharge = makingCharge;
        this.sellingPrice = sellingPrice;
        this.compareAtPrice = compareAtPrice;
        this.stock = stock;
        this.lowStockThreshold = lowStockThreshold;
        this.diamondShape = diamondShape;
        this.diamondColour = diamondColour;
        this.diamondClarity = diamondClarity;
        this.currency = currency;
    }

    /**
     * Save a calculated pricing snapshot and update the selling price.
     */
    public void updateCalculatedPricing(
            BigDecimal baseMetalRatePerGram,
            BigDecimal metalPurityMultiplier,
            BigDecimal metalRatePerGram,
            BigDecimal metalCost,
            BigDecimal diamondRatePerCarat,
            BigDecimal diamondCost,
            BigDecimal makingChargeRatePerGram,
            BigDecimal calculatedMakingCharge,
            BigDecimal calculatedTotal,
            Instant pricingCalculatedAt) {

        this.priceCalculationMode = PRICE_MODE_CALCULATED;

        this.baseMetalRatePerGram = baseMetalRatePerGram;
        this.metalPurityMultiplier = metalPurityMultiplier;
        this.metalRatePerGram = metalRatePerGram;
        this.metalCost = metalCost;

        this.diamondRatePerCarat = diamondRatePerCarat;
        this.diamondCost = diamondCost;

        this.makingChargeRatePerGram = makingChargeRatePerGram;
        this.calculatedMakingCharge = calculatedMakingCharge;

        this.calculatedTotal = calculatedTotal;
        this.pricingCalculatedAt = pricingCalculatedAt;

        this.makingCharge = calculatedMakingCharge;
        this.sellingPrice = calculatedTotal;
    }

    /**
     * Switch to manual pricing and save the admin-entered price.
     * Existing calculated snapshot values are retained.
     */
    public void setManualSellingPrice(BigDecimal sellingPrice) {
        this.priceCalculationMode = PRICE_MODE_MANUAL;
        this.sellingPrice = sellingPrice;
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    // ========================================================
    // GETTERS
    // ========================================================

    public Long getId() {
        return id;
    }

    public Product getProduct() {
        return product;
    }

    public MetalType getMetalType() {
        return metalType;
    }

    public Purity getPurity() {
        return purity;
    }

    public String getMetalColour() {
        return metalColour;
    }

    public String getSize() {
        return size;
    }

    public BigDecimal getMetalWeight() {
        return metalWeight;
    }

    public Integer getDiamondPieces() {
        return diamondPieces;
    }

    public BigDecimal getDiamondWeight() {
        return diamondWeight;
    }

    public BigDecimal getMakingCharge() {
        return makingCharge;
    }

    public BigDecimal getSellingPrice() {
        return sellingPrice;
    }

    public BigDecimal getCompareAtPrice() {
        return compareAtPrice;
    }

    public Integer getStock() {
        return stock;
    }

    public Integer getLowStockThreshold() {
        return lowStockThreshold;
    }

    public String getDiamondShape() {
        return diamondShape;
    }

    public String getDiamondColour() {
        return diamondColour;
    }

    public String getDiamondClarity() {
        return diamondClarity;
    }

    public String getCurrency() {
        return currency;
    }

    public Boolean getActive() {
        return active;
    }

    public String getPriceCalculationMode() {
        return priceCalculationMode;
    }

    public BigDecimal getBaseMetalRatePerGram() {
        return baseMetalRatePerGram;
    }

    public BigDecimal getMetalPurityMultiplier() {
        return metalPurityMultiplier;
    }

    public BigDecimal getMetalRatePerGram() {
        return metalRatePerGram;
    }

    public BigDecimal getMetalCost() {
        return metalCost;
    }

    public BigDecimal getDiamondRatePerCarat() {
        return diamondRatePerCarat;
    }

    public BigDecimal getDiamondCost() {
        return diamondCost;
    }

    public BigDecimal getMakingChargeRatePerGram() {
        return makingChargeRatePerGram;
    }

    public BigDecimal getCalculatedMakingCharge() {
        return calculatedMakingCharge;
    }

    public BigDecimal getCalculatedTotal() {
        return calculatedTotal;
    }

    public Instant getPricingCalculatedAt() {
        return pricingCalculatedAt;
    }
}
