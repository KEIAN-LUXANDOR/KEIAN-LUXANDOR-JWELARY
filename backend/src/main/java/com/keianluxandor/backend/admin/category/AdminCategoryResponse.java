package com.keianluxandor.backend.admin.category;

/** One category for the admin panel, with how many products use it. */
public record AdminCategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        boolean active,
        long productCount
) {
}
