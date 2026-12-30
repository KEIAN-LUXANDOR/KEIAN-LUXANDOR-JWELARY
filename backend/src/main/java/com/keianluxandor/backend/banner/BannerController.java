package com.keianluxandor.backend.banner;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Public: GET /api/banners?placement=home-hero → active banners for that spot, first one first. */
@RestController
public class BannerController {

    private final BannerRepository repository;

    public BannerController(BannerRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/banners")
    public List<BannerResponse> list(@RequestParam(defaultValue = "home-hero") String placement) {
        return repository.findByPlacementAndActiveTrueOrderByPositionAscIdAsc(placement).stream().map(BannerResponse::of).toList();
    }
}
