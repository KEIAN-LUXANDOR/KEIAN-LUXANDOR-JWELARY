
package com.keianluxandor.backend.product;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {

    /**
     * Retrieve all images and videos for one product,
     * ordered by display order and then ID.
     */
    List<ProductImage> findByProductIdOrderByDisplayOrderAscIdAsc(Long productId);

    /**
     * Find a media record only when it belongs to the specified product.
     */
    Optional<ProductImage> findByIdAndProduct_Id(Long id, Long productId);

}
