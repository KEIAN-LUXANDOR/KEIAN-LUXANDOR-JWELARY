package com.keianluxandor.backend.admin.banner;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.banner.Banner;
import com.keianluxandor.backend.banner.BannerRepository;
import com.keianluxandor.backend.banner.BannerRequest;
import com.keianluxandor.backend.banner.BannerResponse;

import jakarta.validation.Valid;

/** Admin -> Banners. Signed-in admins only (SecurityConfig: /api/admin/**). */
@RestController
@RequestMapping("/api/admin/banners")
public class AdminBannerController {

    private final BannerRepository repository;

    public AdminBannerController(BannerRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<BannerResponse> list() {
        return repository.findAllByOrderByPlacementAscPositionAscIdAsc().stream().map(BannerResponse::of).toList();
    }

    @GetMapping("/{id}")
    public BannerResponse get(@PathVariable Long id) {
        return BannerResponse.of(find(id));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<BannerResponse> create(@Valid @RequestBody BannerRequest request) {
        Banner banner = repository.save(new Banner(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(BannerResponse.of(banner));
    }

    @PutMapping("/{id}")
    @Transactional
    public BannerResponse update(@PathVariable Long id, @Valid @RequestBody BannerRequest request) {
        Banner banner = find(id);
        banner.update(request);
        return BannerResponse.of(repository.save(banner));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.delete(find(id));
        return ResponseEntity.noContent().build();
    }

    private Banner find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Banner not found. ID: " + id));
    }
}
