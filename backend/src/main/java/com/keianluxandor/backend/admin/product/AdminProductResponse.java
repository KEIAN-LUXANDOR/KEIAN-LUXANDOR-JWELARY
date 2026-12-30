
package com.keianluxandor.backend.admin.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public record AdminProductResponse(
        Long id,
        String sku,
        String name,
        String shortDescription,
        String description,
        Long categoryId,
        String categoryName,
        String categorySlug,
        String productType,
        String badge,
        String status,
        Boolean active,
        Set<String> tags,
        List<VariantResponse> variants,
        List<ImageResponse> images,
        SeoResponse seo
) {

    public record VariantResponse(
            Long id,
            Long metalTypeId,
            String metalTypeName,
            Long purityId,
            String purityName,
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
            String currency,
            Boolean active,

            String priceCalculationMode,
            BigDecimal baseMetalRatePerGram,
            BigDecimal metalPurityMultiplier,
            BigDecimal metalRatePerGram,
            BigDecimal metalCost,
            BigDecimal diamondRatePerCarat,
            BigDecimal diamondCost,
            BigDecimal makingChargeRatePerGram,
            BigDecimal calculatedMakingCharge,
            BigDecimal calculatedTotal,
            Instant pricingCalculatedAt
    ) {
    }

    public record ImageResponse(
            Long id,
            Long variantId,
            String imageUrl,
            String altText,
            Integer displayOrder,
            Boolean primary,
            String mediaType,
            String thumbnailUrl
    ) {
    }

    public record SeoResponse(
            Long id,
            String urlSlug,
            String seoTitle,
            String metaDescription,
            String metaKeywords,
            String canonicalUrl
    ) {
    }
}
