
package com.keianluxandor.backend.auth;

public record AdminSessionResponse(
        String email,
        String role
) {
}
