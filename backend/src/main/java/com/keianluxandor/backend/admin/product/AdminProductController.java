
package com.keianluxandor.backend.admin.product;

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

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final AdminProductService adminProductService;

    public AdminProductController(AdminProductService adminProductService) {
        this.adminProductService = adminProductService;
    }

    // Get all products
    @GetMapping
    public ResponseEntity<List<AdminProductResponse>> getAllProducts() {
        return ResponseEntity.ok(adminProductService.getAllProducts());
    }

    // Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<AdminProductResponse> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(adminProductService.getProduct(id));
    }

    // Create product
    @PostMapping
    public ResponseEntity<AdminProductResponse> createProduct(
            @RequestBody AdminProductRequest request) {

        AdminProductResponse response = adminProductService.createProduct(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Update product
    @PutMapping("/{id}")
    public ResponseEntity<AdminProductResponse> updateProduct(
            @PathVariable Long id,
            @RequestBody AdminProductRequest request) {

        return ResponseEntity.ok(adminProductService.updateProduct(id, request));
    }

    // Archive product (not permanently deleted)
    @DeleteMapping("/{id}")
    public ResponseEntity<AdminProductResponse> archiveProduct(@PathVariable Long id) {
        return ResponseEntity.ok(adminProductService.archiveProduct(id));
    }

    // Restore archived product
    @PutMapping("/{id}/restore")
    public ResponseEntity<AdminProductResponse> restoreProduct(@PathVariable Long id) {
        return ResponseEntity.ok(adminProductService.restoreProduct(id));
    }

    // Permanently delete product and associated database records
    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Void> permanentlyDeleteProduct(@PathVariable Long id) {

        adminProductService.permanentlyDeleteProduct(id);

        return ResponseEntity.noContent().build();
    }

    // Delete individual product image or video
    @DeleteMapping("/{productId}/media/{mediaId}")
    public ResponseEntity<Void> deleteProductMedia(
            @PathVariable Long productId,
            @PathVariable Long mediaId) {

        adminProductService.deleteProductMedia(productId, mediaId);

        return ResponseEntity.noContent().build();
    }
}
