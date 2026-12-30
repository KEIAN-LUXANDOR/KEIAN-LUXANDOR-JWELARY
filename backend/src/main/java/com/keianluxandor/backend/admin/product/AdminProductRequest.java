
package com.keianluxandor.backend.admin.product;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

public record AdminProductRequest(
        String sku,
        String name,
        String shortDescription,
        String description,
        Long categoryId,
        String productType,
        String badge,
        String status,
        Set<String> tags,
        List<VariantRequest> variants,
        List<ImageRequest> images,
        SeoRequest seo
) {

    public record VariantRequest(
            Long id,
            Long metalTypeId,
            Long purityId,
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
            String priceCalculationMode
    ) {
    }

    public record ImageRequest(
            Long id,
            Long variantId,
            /** The gold color a photo shows (Yellow, Rose, White Gold, Silver). Linked to the first variant in it. */
            Long metalTypeId,
            String imageUrl,
            String altText,
            Integer displayOrder,
            Boolean primary,
            String mediaType,
            String thumbnailUrl
    ) {
    }

    public record SeoRequest(
            String urlSlug,
            String seoTitle,
            String metaDescription,
            String metaKeywords,
            String canonicalUrl
    ) {
    }
}
