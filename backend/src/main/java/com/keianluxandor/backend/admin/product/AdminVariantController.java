package com.keianluxandor.backend.admin.product;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.EntityManager;

/**
 * DELETE /api/admin/products/{productId}/variants/{variantId}
 * Removes one variant. The last variant of a product can't be removed (archive the product instead).
 */
@RestController
public class AdminVariantController {

    private final EntityManager entityManager;

    public AdminVariantController(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @DeleteMapping("/api/admin/products/{productId}/variants/{variantId}")
    @Transactional
    public ResponseEntity<Void> deleteVariant(@PathVariable Long productId, @PathVariable Long variantId) {
        long found = ((Number) entityManager.createNativeQuery(
                        "SELECT COUNT(*) FROM product_variants WHERE id = :variantId AND product_id = :productId")
                .setParameter("variantId", variantId)
                .setParameter("productId", productId)
                .getSingleResult()).longValue();
        if (found == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Variant not found for product. Product ID: " + productId + ", Variant ID: " + variantId);
        }
        long total = ((Number) entityManager.createNativeQuery(
                        "SELECT COUNT(*) FROM product_variants WHERE product_id = :productId")
                .setParameter("productId", productId)
                .getSingleResult()).longValue();
        if (total <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A product needs at least one variant. Archive the product instead.");
        }
        // Photos linked to this variant stay on the product, linked to another variant of the same color when there is one.
        entityManager.createNativeQuery("""
                        UPDATE product_images SET variant_id = (
                            SELECT MIN(other.id) FROM product_variants other
                            JOIN product_variants gone ON gone.id = :variantId
                            WHERE other.product_id = :productId AND other.id <> :variantId AND other.metal_type_id = gone.metal_type_id)
                        WHERE variant_id = :variantId""")
                .setParameter("variantId", variantId)
                .setParameter("productId", productId)
                .executeUpdate();
        entityManager.createNativeQuery("DELETE FROM product_variants WHERE id = :variantId AND product_id = :productId")
                .setParameter("variantId", variantId)
                .setParameter("productId", productId)
                .executeUpdate();
        entityManager.clear();
        return ResponseEntity.noContent().build();
    }
}
