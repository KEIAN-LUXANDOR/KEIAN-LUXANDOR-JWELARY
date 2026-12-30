package com.keianluxandor.backend.collection;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Collections for the website (open to everyone). Products: GET /api/products?tag={slug}. */
@RestController
@RequestMapping("/api/collections")
public class CollectionController {

    private final CollectionService service;

    public CollectionController(CollectionService service) {
        this.service = service;
    }

    /** GET /api/collections → every active collection, in the admin's order. */
    @GetMapping
    public List<CollectionResponse> list() {
        return service.active();
    }

    /** GET /api/collections/signature-rings → one active collection, or 404. */
    @GetMapping("/{slug}")
    public CollectionResponse get(@PathVariable String slug) {
        return service.activeBySlug(slug).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found"));
    }
}
