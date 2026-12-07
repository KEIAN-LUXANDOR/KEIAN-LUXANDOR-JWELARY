package com.keianluxandor.backend.product;

import java.math.BigDecimal;
import java.util.List;

/**
 * The JSON the website receives for one product (GET /api/products).
 * Field names match the website's ApiProduct type
 * (frontend/customer-website/src/components/product/productTypes.ts).
 */
public record ProductResponse(
		Long id,
		String sku,
		String name,
		String type,              // "Ring", "Earrings", "Pendant" ...
		String metal,             // "18K Yellow Gold"
		BigDecimal price,         // selling price of the first variant
		String currency,          // "INR" today; the shop will sell in USD
		String badge,             // e.g. "New" (not in the database yet)
		Double rating,            // reviews come later
		Integer reviews,
		String shortDescription,
		String description,
		String tone,              // colour the website uses while there is no photo
		List<String> images,      // empty until photos are in Azure Blob Storage
		String category,          // category slug, e.g. "rings"
		BigDecimal caratWeight,   // total diamond carats
		Integer diamondPieces,
		List<VariantResponse> variants) {

	/** One buyable version of the product. */
	public record VariantResponse(
			Long id,
			String metal,
			String purity,
			String colour,
			BigDecimal grossWeight,
			BigDecimal netWeight,
			Integer diamondPieces,
			BigDecimal diamondWeight,
			BigDecimal price,
			String currency) {
	}
}