
package com.keianluxandor.backend.auth;

public record AdminLoginResponse(
        String accessToken,
        String tokenType,
        long expiresIn
) {
}
