package com.keianluxandor.backend.product;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Readable web addresses for products: "18K Yellow Gold Diamond Ring - 1.29 ct"
 * → "18k-yellow-gold-diamond-ring-1-29-ct". Same rule as migration V011.
 */
public final class ProductSlugs {

    private static final int MAX_LENGTH = 180;

    private ProductSlugs() {
    }

    /** Lower case, letters and numbers only, words joined by single dashes. Empty if nothing is left. */
    public static String normalize(String text) {
        if (text == null) {
            return "";
        }
        String plain = Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
        String slug = plain.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        if (slug.length() > MAX_LENGTH) {
            slug = slug.substring(0, MAX_LENGTH).replaceAll("-+$", "");
        }
        return slug;
    }

    /** An address for a product that doesn't have one, made from its name; adds the id when the name's address is taken. */
    public static String forProduct(Product product, ProductSeoRepository seoRepository) {
        String base = normalize(product.getName());
        if (base.isEmpty()) {
            base = "product";
        }
        return "product".equals(base) || seoRepository.existsByUrlSlug(base)
                ? base + "-" + product.getId()
                : base;
    }
}
