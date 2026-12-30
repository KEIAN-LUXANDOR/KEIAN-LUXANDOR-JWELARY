
package com.keianluxandor.backend.product;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import com.keianluxandor.backend.common.LabGrown;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business rules for products: which ones to show, and how they look as JSON. */
@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository repository;
    private final ProductSeoRepository seoRepository;

    public ProductService(ProductRepository repository, ProductSeoRepository seoRepository) {
        this.repository = repository;
        this.seoRepository = seoRepository;
    }

    /** All active products, newest first. If a tag is given (e.g. "rings" or "signature"): that category, or products with that tag. */
    public List<ProductResponse> findAll(String tag) {
        return repository.findByStatusOrderByIdDesc("active").stream()
                .filter(p -> tag == null || tag.isBlank()
                        || tag.equalsIgnoreCase(p.getCategory().getSlug())
                        || p.getTags().stream().anyMatch(tag::equalsIgnoreCase))
                .map(this::toResponse)
                .toList();
    }

    /** One active product by its web address. */
    public Optional<ProductResponse> findBySlug(String slug) {
        return seoRepository.findByUrlSlug(slug == null ? "" : slug.trim().toLowerCase(java.util.Locale.ROOT))
                .map(ProductSeo::getProduct)
                .filter(p -> "active".equals(p.getStatus()))
                .map(this::toResponse);
    }

    /** One active product, or empty if it doesn't exist or is archived. */
    public Optional<ProductResponse> findById(Long id) {
        return repository.findByIdAndStatus(id, "active")
                .map(this::toResponse);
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

        List<ProductImage> productMedia = product.getImages().stream()
                .sorted(Comparator.comparing(
                        ProductImage::getDisplayOrder,
                        Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();

        // Existing API field: image URLs only.
        List<String> images = productMedia.stream()
                .filter(item -> "IMAGE".equalsIgnoreCase(item.getMediaType()))
                .map(ProductImage::getImageUrl)
                .toList();

        // Structured API field: images and videos with their metadata.
        List<ProductResponse.MediaResponse> media = productMedia.stream()
                .map(item -> new ProductResponse.MediaResponse(
                        item.getId(),
                        item.getMediaType(),
                        item.getImageUrl(),
                        item.getThumbnailUrl(),
                        item.getAltText(),
                        item.getDisplayOrder(),
                        item.getPrimary(),
                        item.getVariant() == null
                                ? null
                                : item.getVariant().getId()
                ))
                .toList();

        List<ProductResponse.VariantResponse> variantResponses = variants.stream().map(this::toVariantResponse).toList();
        ProductSeo seo = product.getSeo();

        return new ProductResponse(
                product.getId(),
                product.getSku(),
                LabGrown.name(product.getName()),
                blank(product.getProductType()) ? typeOf(product.getCategory().getSlug()) : product.getProductType().trim(),
                main == null ? null : metalLabel(main),
                main == null ? null : main.getSellingPrice(),
                main == null ? null : main.getCurrency(),
                blank(product.getBadge()) ? null : product.getBadge().trim(),
                null,
                null,
                LabGrown.label(product.getShortDescription()),
                LabGrown.label(description),
                main == null ? "cream" : toneOf(main),
                images,
                product.getCategory().getSlug(),
                main == null ? null : main.getDiamondWeight(),
                main == null ? null : main.getDiamondPieces(),
                variantResponses,
                media,
                seo == null ? null : seo.getUrlSlug(),
                seo == null ? null : LabGrown.name(seo.getSeoTitle()),
                seo == null ? null : LabGrown.label(seo.getMetaDescription()),
                product.getTags().stream().sorted().toList(),
                main == null ? null : main.getCompareAtPrice(),
                main == null ? null : textOrNull(main.getDiamondShape()),
                main == null ? null : textOrNull(main.getDiamondColour()),
                main == null ? null : textOrNull(main.getDiamondClarity())
        );
    }

    private ProductResponse.VariantResponse toVariantResponse(ProductVariant v) {
        return new ProductResponse.VariantResponse(
                v.getId(),
                metalLabel(v),
                v.getPurity() == null ? null : v.getPurity().getName(),
                v.getMetalColour(),
                v.getMetalWeight(),
                v.getDiamondPieces(),
                v.getDiamondWeight(),
                v.getSellingPrice(),
                v.getCurrency(),
                textOrNull(v.getSize()),
                v.getCompareAtPrice(),
                textOrNull(v.getDiamondShape()),
                textOrNull(v.getDiamondColour()),
                textOrNull(v.getDiamondClarity())
        );
    }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private static String textOrNull(String value) {
        return blank(value) ? null : value.trim();
    }

    /** "18K Yellow Gold", or "14K Two-Tone Gold" for yellow + white. */
    private String metalLabel(ProductVariant v) {
        String metal = "Yellow-White".equals(v.getMetalColour())
                ? "Two-Tone Gold"
                : v.getMetalType().getName();

        return v.getPurity() == null
                ? metal
                : v.getPurity().getName() + " " + metal;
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