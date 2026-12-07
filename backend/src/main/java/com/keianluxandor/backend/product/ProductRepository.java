package com.keianluxandor.backend.product;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/** Reads products from the database. Spring writes the SQL from the method names. */
public interface ProductRepository extends JpaRepository<Product, Long> {

	/** All active products, in ID order (1, 2, 3 ...), with their category and variants. */
	@EntityGraph(attributePaths = { "category", "variants", "variants.metalType", "variants.purity" })
	List<Product> findByActiveTrueOrderByIdAsc();

	/** One active product by its ID, or empty if it doesn't exist or is archived. */
	@EntityGraph(attributePaths = { "category", "variants", "variants.metalType", "variants.purity" })
	Optional<Product> findByIdAndActiveTrue(Long id);
}