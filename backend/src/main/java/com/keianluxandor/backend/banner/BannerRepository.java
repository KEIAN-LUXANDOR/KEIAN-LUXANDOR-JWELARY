package com.keianluxandor.backend.banner;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BannerRepository extends JpaRepository<Banner, Long> {

    List<Banner> findByPlacementAndActiveTrueOrderByPositionAscIdAsc(String placement);

    List<Banner> findAllByOrderByPlacementAscPositionAscIdAsc();
}
