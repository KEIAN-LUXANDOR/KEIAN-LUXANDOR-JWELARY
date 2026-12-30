package com.keianluxandor.backend.collection;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Admin -> Collections form. Leave slug empty to make it from the name. */
public record CollectionRequest(
        @NotBlank(message = "Name is required.") @Size(max = 120) String name,
        @Size(max = 60) String slug,
        @Size(max = 600) String description,
        @Size(max = 500) String imageUrl,
        @Size(max = 100) String seoTitle,
        @Size(max = 300) String metaDescription,
        Boolean active,
        @Min(0) @Max(9999) Integer position
) {
}
