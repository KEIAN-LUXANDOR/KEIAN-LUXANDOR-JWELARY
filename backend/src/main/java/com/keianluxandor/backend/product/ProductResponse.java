
package com.keianluxandor.backend.product;

import java.math.BigDecimal;
import java.util.List;

/**
 * The JSON the website receives for one product (GET /api/products).
 */
public record ProductResponse(
        Long id,
        String sku,
        String name,
        String type,
        String metal,
        BigDecimal price,
        String currency,
        String badge,
        Double rating,
        Integer reviews,
        String shortDescription,
        String description,
        String tone,

        // Existing image URL list retained for compatibility.
        List<String> images,

        String category,
        BigDecimal caratWeight,
        Integer diamondPieces,
        List<VariantResponse> variants,

        // Structured product media (images and videos).
        List<MediaResponse> media,

        // Readable web address (/product/<slug>) and search-engine text set in the admin (SEO).
        String slug,
        String seoTitle,
        String metaDescription,

        /** Tags set in the admin (collections such as "signature" or "bestsellers"). */
        List<String> tags,

        /** Earlier price shown crossed out next to the price (same currency), or null. */
        BigDecimal compareAtPrice,
        String diamondShape,
        String diamondColor,
        String diamondClarity
) {

    /** One buyable version of the product. */
    public record VariantResponse(
            Long id,
            String metal,
            String purity,
            String colour,
            BigDecimal metalWeight,
            Integer diamondPieces,
            BigDecimal diamondWeight,
            BigDecimal price,
            String currency,
            /** Ring size or length this price is for; null = every size. */
            String size,
            BigDecimal compareAtPrice,
            String diamondShape,
            String diamondColor,
            String diamondClarity
    ) {
    }

    /** One image or video in the product gallery. */
    public record MediaResponse(
            Long id,
            String mediaType,
            String url,
            String thumbnailUrl,
            String altText,
            Integer displayOrder,
            Boolean primary,
            Long variantId
    ) {
    }
}
