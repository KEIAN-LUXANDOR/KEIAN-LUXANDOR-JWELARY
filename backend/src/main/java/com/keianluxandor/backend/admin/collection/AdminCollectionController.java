package com.keianluxandor.backend.admin.collection;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.collection.CollectionRequest;
import com.keianluxandor.backend.collection.CollectionResponse;
import com.keianluxandor.backend.collection.CollectionService;

import jakarta.validation.Valid;

/** Admin -> Collections. Signed-in admins only (SecurityConfig: /api/admin/**). */
@RestController
@RequestMapping("/api/admin/collections")
public class AdminCollectionController {

    /** Body of PUT /{id}/products. */
    public record ProductIds(List<Long> productIds) {
    }

    private final CollectionService service;

    public AdminCollectionController(CollectionService service) {
        this.service = service;
    }

    @GetMapping
    public List<CollectionResponse> list() {
        return service.all();
    }

    @GetMapping("/{id}")
    public CollectionResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    public ResponseEntity<CollectionResponse> create(@Valid @RequestBody CollectionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public CollectionResponse update(@PathVariable Long id, @Valid @RequestBody CollectionRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** GET /api/admin/collections/{id}/products → [12, 7, 3] (product ids). */
    @GetMapping("/{id}/products")
    public ProductIds products(@PathVariable Long id) {
        return new ProductIds(service.productIds(id));
    }

    /** PUT /api/admin/collections/{id}/products {"productIds":[12,7]} → exactly these products are in it. */
    @PutMapping("/{id}/products")
    public ProductIds setProducts(@PathVariable Long id, @RequestBody ProductIds body) {
        return new ProductIds(service.setProducts(id, body.productIds()));
    }
}
