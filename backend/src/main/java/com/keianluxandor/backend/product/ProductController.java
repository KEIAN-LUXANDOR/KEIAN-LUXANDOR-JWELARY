package com.keianluxandor.backend.product;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Web addresses for products, used by the customer website. */
@RestController
@RequestMapping("/api/products")
public class ProductController {

	private final ProductService service;

	public ProductController(ProductService service) {
		this.service = service;
	}

	/** GET /api/products            → every active product
	 *  GET /api/products?tag=rings   → only one category */
	@GetMapping
	public List<ProductResponse> list(@RequestParam(required = false) String tag) {
		return service.findAll(tag);
	}

	/** GET /api/products/1 → one product, or 404 if it doesn't exist or is archived. */
	@GetMapping("/{id}")
	public ProductResponse get(@PathVariable Long id) {
		return service.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product " + id + " not found"));
	}
}