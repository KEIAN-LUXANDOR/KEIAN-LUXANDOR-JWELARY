package com.keianluxandor.backend.admin.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body of POST/PUT /api/admin/categories. Example: { "name": "Rings", "slug": "rings", "description": "", "active": true } */
public record AdminCategoryRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Size(max = 120) String slug,
        String description,
        Boolean active
) {
}
