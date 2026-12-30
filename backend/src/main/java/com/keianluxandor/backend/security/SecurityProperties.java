package com.keianluxandor.backend.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(
        Admin admin,
        Jwt jwt
) {

    public record Admin(
            String email,
            String passwordHash
    ) {
    }

    public record Jwt(
            String secret,
            long expirationMs
    ) {
    }
}