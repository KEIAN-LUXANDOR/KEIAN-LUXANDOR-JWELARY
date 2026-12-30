
package com.keianluxandor.backend.product;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // Customer API: active products only, newest first
    @EntityGraph(attributePaths = {
        "category", "variants", "variants.metalType", "variants.purity"
    })
    List<Product> findByStatusOrderByIdDesc(String status);

    // Customer API: one active product
    @EntityGraph(attributePaths = {
        "category", "variants", "variants.metalType", "variants.purity"
    })
    Optional<Product> findByIdAndStatus(Long id, String status);

    // Admin API: all products, including drafts and archived products
    @EntityGraph(attributePaths = {
        "category", "variants", "variants.metalType", "variants.purity"
    })
    List<Product> findAllByOrderByIdAsc();

    // Admin API: one product regardless of status
    @EntityGraph(attributePaths = {
        "category", "variants", "variants.metalType", "variants.purity"
    })
    Optional<Product> findWithDetailsById(Long id);

    // Check whether a SKU is already used
    boolean existsBySkuIgnoreCase(String sku);
}
