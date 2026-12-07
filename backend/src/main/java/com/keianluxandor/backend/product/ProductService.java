package com.keianluxandor.backend.product;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business rules for products: which ones to show, and how they look as JSON. */
@Service
@Transactional(readOnly = true)
public class ProductService {

	private final ProductRepository repository;

	public ProductService(ProductRepository repository) {
		this.repository = repository;
	}

	/** All active products. If a tag is given (e.g. "rings"), only that category. */
	public List<ProductResponse> findAll(String tag) {
		return repository.findByActiveTrueOrderByIdAsc().stream()
				.filter(p -> tag == null || tag.isBlank() || tag.equalsIgnoreCase(p.getCategory().getSlug()))
				.map(this::toResponse)
				.toList();
	}

	/** One active product, or empty if it doesn't exist or is archived. */
	public Optional<ProductResponse> findById(Long id) {
		return repository.findByIdAndActiveTrue(id).map(this::toResponse);
	}

	// ---------- turning a Product into JSON ----------

	private ProductResponse toResponse(Product product) {
		List<ProductVariant> variants = product.getVariants().stream()
				.filter(v -> !Boolean.FALSE.equals(v.getActive()))
				.toList();
		ProductVariant main = variants.isEmpty() ? null : variants.get(0);

		String description = product.getDescription() != null
				? product.getDescription()
				: product.getShortDescription();

		return new ProductResponse(
				product.getId(),
				product.getSku(),
				product.getName(),
				typeOf(product.getCategory().getSlug()),
				main == null ? null : metalLabel(main),
				main == null ? null : main.getSellingPrice(),
				main == null ? null : main.getCurrency(),
				null,
				null,
				null,
				product.getShortDescription(),
				description,
				main == null ? "cream" : toneOf(main),
				List.of(),
				product.getCategory().getSlug(),
				main == null ? null : main.getDiamondWeight(),
				main == null ? null : main.getDiamondPieces(),
				variants.stream().map(this::toVariantResponse).toList());
	}

	private ProductResponse.VariantResponse toVariantResponse(ProductVariant v) {
		return new ProductResponse.VariantResponse(
				v.getId(),
				metalLabel(v),
				v.getPurity() == null ? null : v.getPurity().getName(),
				v.getMetalColour(),
				v.getGrossWeight(),
				v.getNetWeight(),
				v.getDiamondPieces(),
				v.getDiamondWeight(),
				v.getSellingPrice(),
				v.getCurrency());
	}

	/** "18K Yellow Gold", or "14K Two-Tone Gold" for yellow + white. */
	private String metalLabel(ProductVariant v) {
		String metal = "Yellow-White".equals(v.getMetalColour()) ? "Two-Tone Gold" : v.getMetalType().getName();
		return v.getPurity() == null ? metal : v.getPurity().getName() + " " + metal;
	}

	/** Category slug → the word the website shows, e.g. "rings" → "Ring". */
	private String typeOf(String categorySlug) {
		return switch (categorySlug) {
			case "rings" -> "Ring";
			case "earrings" -> "Earrings";
			case "pendants" -> "Pendant";
			case "bracelets" -> "Bracelet";
			case "necklaces" -> "Necklace";
			default -> categorySlug;
		};
	}

	/** Placeholder colour while there is no photo: gold, rose, silver or cream. */
	private String toneOf(ProductVariant v) {
		if ("Silver".equals(v.getMetalType().getName())) {
			return "silver";
		}
		String colour = v.getMetalColour() == null ? "" : v.getMetalColour();
		return switch (colour) {
			case "Yellow", "Yellow-White" -> "gold";
			case "Rose" -> "rose";
			case "White" -> "silver";
			default -> "cream";
		};
	}
}