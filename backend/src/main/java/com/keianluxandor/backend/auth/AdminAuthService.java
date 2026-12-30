
package com.keianluxandor.backend.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.security.JwtService;
import com.keianluxandor.backend.security.LoginLimiter;
import com.keianluxandor.backend.security.SecurityProperties;

@Service
public class AdminAuthService {

    private final SecurityProperties securityProperties;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginLimiter limiter;

    public AdminAuthService(
            SecurityProperties securityProperties,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            LoginLimiter limiter
    ) {
        this.securityProperties = securityProperties;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.limiter = limiter;
    }

    public AdminLoginResponse login(AdminLoginRequest request) {

        String configuredEmail = securityProperties.admin().email();
        String configuredPasswordHash =
                securityProperties.admin().passwordHash();

        if (configuredEmail == null || configuredEmail.isBlank()
                || configuredPasswordHash == null
                || configuredPasswordHash.isBlank()) {
            throw new IllegalStateException(
                    "Administrator login credentials are not configured."
            );
        }

        String submittedEmail = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        limiter.attempt("admin:" + submittedEmail);

        String expectedEmail = configuredEmail
                .trim()
                .toLowerCase(Locale.ROOT);

        boolean emailMatches = MessageDigest.isEqual(
                submittedEmail.getBytes(StandardCharsets.UTF_8),
                expectedEmail.getBytes(StandardCharsets.UTF_8)
        );

        boolean passwordMatches;

        try {
            passwordMatches = passwordEncoder.matches(
                    request.password(),
                    configuredPasswordHash
            );
        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException(
                    "Administrator password hash configuration is invalid.",
                    exception
            );
        }

        if (!emailMatches || !passwordMatches) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        limiter.success("admin:" + submittedEmail);

        String accessToken = jwtService.generateToken(expectedEmail);

        long expiresIn = securityProperties.jwt().expirationMs() / 1000;

        return new AdminLoginResponse(
                accessToken,
                "Bearer",
                expiresIn
        );
    }
}
