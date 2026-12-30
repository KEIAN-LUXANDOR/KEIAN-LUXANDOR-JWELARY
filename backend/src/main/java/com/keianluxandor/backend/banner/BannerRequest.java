package com.keianluxandor.backend.banner;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body of POST/PUT /api/admin/banners. Field names match the website's JSON. */
public record BannerRequest(
        @NotBlank @Size(max = 160) String title,
        @Size(max = 160) String subtitle,
        @Size(max = 400) String text,
        @NotBlank @Size(max = 500) String image,
        @Size(max = 500) String mobileImage,
        String layout,
        @Size(max = 80) String ctaLabel,
        @Size(max = 300) String ctaLink,
        @Size(max = 40) String placement,
        Integer position,
        Boolean active
) {
}
