package com.keianluxandor.backend.collection;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CollectionRepository extends JpaRepository<ShopCollection, Long> {

    Optional<ShopCollection> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<ShopCollection> findAllByOrderByPositionAscNameAsc();

    List<ShopCollection> findByActiveTrueOrderByPositionAscNameAsc();
}
