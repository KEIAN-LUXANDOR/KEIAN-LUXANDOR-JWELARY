
package com.keianluxandor.backend.product;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductSeoRepository extends JpaRepository<ProductSeo, Long> {

    Optional<ProductSeo> findByProduct_Id(Long productId);

    boolean existsByUrlSlug(String urlSlug);

    Optional<ProductSeo> findByUrlSlug(String urlSlug);
}
