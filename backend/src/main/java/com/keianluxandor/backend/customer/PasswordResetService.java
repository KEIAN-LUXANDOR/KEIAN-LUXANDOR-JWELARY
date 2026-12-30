package com.keianluxandor.backend.customer;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.security.LoginLimiter;

/**
 * Forgot password:
 * 1. requestReset(email): if an active account has that email, make a random one-time token (valid 30 minutes),
 *    store only its SHA-256 hash and send the link {frontend}/reset-password?token=…  The answer never says whether
 *    the email has an account. At most 3 links per account per hour.
 * 2. reset(token, password): checks the token, sets the new password, uses up every open link and ends every
 *    existing sign-in (password_version goes up).
 */
@Service
public class PasswordResetService {

    private static final int VALID_MINUTES = 30;
    private static final int MAX_PER_HOUR = 3;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final CustomerRepository customers;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder passwordEncoder;
    private final CustomerMailer mailer;
    private final LoginLimiter limiter;
    private final String frontendUrl;

    public PasswordResetService(CustomerRepository customers, PasswordResetTokenRepository tokens, PasswordEncoder passwordEncoder,
                                CustomerMailer mailer, LoginLimiter limiter, @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.customers = customers;
        this.tokens = tokens;
        this.passwordEncoder = passwordEncoder;
        this.mailer = mailer;
        this.limiter = limiter;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Transactional
    public void requestReset(String email) {
        Customer customer = customers.findByEmail(email.trim().toLowerCase(Locale.ROOT)).orElse(null);
        if (customer == null || customer.isBlocked()) {
            return; // same answer either way, so nobody can test which emails have accounts
        }
        Instant now = Instant.now();
        if (tokens.countByCustomerIdAndCreatedAtAfter(customer.getId(), now.minus(Duration.ofHours(1))) >= MAX_PER_HOUR) {
            return;
        }
        byte[] raw = new byte[32];
        RANDOM.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        tokens.save(new PasswordResetToken(customer.getId(), sha256(token), now.plus(Duration.ofMinutes(VALID_MINUTES))));
        mailer.sendPasswordReset(customer, frontendUrl + "/reset-password?token=" + token, VALID_MINUTES);
    }

    @Transactional
    public void reset(String token, String newPassword) {
        PasswordResetToken found = tokens.findByTokenHash(sha256(token.trim()))
                .filter(t -> t.isUsable(Instant.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "This reset link has expired or was already used. Please ask for a new one."));
        Customer customer = customers.findById(found.getCustomerId())
                .filter(c -> !c.isBlocked())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "This account can’t be reset. Please contact us."));
        customer.changePassword(passwordEncoder.encode(newPassword));
        customers.save(customer);
        limiter.success(CustomerAccountService.limitKey(customer.getEmail()));
        tokens.findByCustomerIdAndUsedAtIsNull(customer.getId()).forEach(PasswordResetToken::markUsed);
    }

    private static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
