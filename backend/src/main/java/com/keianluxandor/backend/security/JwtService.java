package com.keianluxandor.backend.security;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(SecurityProperties securityProperties) {

        String secret = securityProperties.jwt().secret();

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET environment variable is not configured."
            );
        }

        try {
            byte[] keyBytes = Decoders.BASE64.decode(secret);

            if (keyBytes.length < 32) {
                throw new IllegalStateException(
                        "JWT_SECRET must contain at least 256 bits of key material."
                );
            }

            this.signingKey = Keys.hmacShaKeyFor(keyBytes);

        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException(
                    "JWT_SECRET must be a valid Base64-encoded secret.",
                    exception
            );
        }

        this.expirationMs = securityProperties.jwt().expirationMs();

        if (expirationMs <= 0) {
            throw new IllegalStateException(
                    "JWT expiration must be greater than zero."
            );
        }
    }

    public String generateToken(String email) {

        Date issuedAt = new Date();
        Date expiration = new Date(
                issuedAt.getTime() + expirationMs
        );

        return Jwts.builder()
                .subject(email)
                .issuedAt(issuedAt)
                .expiration(expiration)
                .signWith(signingKey)
                .compact();
    }

    /** Claim that marks a customer token. Admin tokens have no role claim. */
    public static final String ROLE_CLAIM = "role";
    public static final String CUSTOMER_ROLE = "CUSTOMER";
    private static final String CUSTOMER_SUBJECT_PREFIX = "customer:";

    /** Claim with the customer's password version: a token from before a password change is refused. */
    public static final String PASSWORD_VERSION_CLAIM = "pwv";

    /** What a valid customer token says. */
    public record CustomerClaims(Long customerId, int passwordVersion) {
    }

    /** Token for a signed-in customer: subject "customer:{id}", claims role=CUSTOMER and pwv. Never valid as an admin token. */
    public String generateCustomerToken(Long customerId, int passwordVersion) {

        Date issuedAt = new Date();
        Date expiration = new Date(issuedAt.getTime() + expirationMs);

        return Jwts.builder()
                .subject(CUSTOMER_SUBJECT_PREFIX + customerId)
                .claim(ROLE_CLAIM, CUSTOMER_ROLE)
                .claim(PASSWORD_VERSION_CLAIM, passwordVersion)
                .issuedAt(issuedAt)
                .expiration(expiration)
                .signWith(signingKey)
                .compact();
    }

    /** The customer ID and password version in a valid, unexpired customer token; null for any other token. */
    public CustomerClaims customerClaimsFrom(String token) {
        try {
            Claims claims = extractAllClaims(token);
            if (!CUSTOMER_ROLE.equals(claims.get(ROLE_CLAIM, String.class))
                    || claims.getExpiration() == null
                    || !claims.getExpiration().after(new Date())
                    || claims.getSubject() == null
                    || !claims.getSubject().startsWith(CUSTOMER_SUBJECT_PREFIX)) {
                return null;
            }
            Integer pwv = claims.get(PASSWORD_VERSION_CLAIM, Integer.class);
            return new CustomerClaims(Long.valueOf(claims.getSubject().substring(CUSTOMER_SUBJECT_PREFIX.length())), pwv == null ? 0 : pwv);
        } catch (RuntimeException exception) {
            return null;
        }
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    public boolean isTokenValid(String token, String expectedEmail) {

        try {
            Claims claims = extractAllClaims(token);

            return expectedEmail.equals(claims.getSubject())
                    && claims.get(ROLE_CLAIM) == null
                    && claims.getExpiration() != null
                    && claims.getExpiration().after(new Date());

        } catch (RuntimeException exception) {
            return false;
        }
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}