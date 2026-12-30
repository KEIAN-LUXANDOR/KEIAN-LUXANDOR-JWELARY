package com.keianluxandor.backend.customer;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.customer.CustomerDtos.AuthResponse;
import com.keianluxandor.backend.customer.CustomerDtos.ForgotPasswordRequest;
import com.keianluxandor.backend.customer.CustomerDtos.ResetPasswordRequest;
import com.keianluxandor.backend.customer.CustomerDtos.LoginRequest;
import com.keianluxandor.backend.customer.CustomerDtos.RegisterRequest;

import jakarta.validation.Valid;

/**
 * Website customer sign-up and sign-in (open to everyone).
 * POST /api/customers/auth/register  { firstName, lastName, email, password(min 8) } → 201 AuthResponse
 * POST /api/customers/auth/login     { email, password } → AuthResponse
 * POST /api/customers/auth/forgot-password { email } → 202 (always the same answer)
 * POST /api/customers/auth/reset-password  { token, password(min 8) } → 204, or 400 if the link is expired / used
 * Separate from the admin sign-in (/api/auth/login): a customer token can never open /api/admin/**.
 */
@RestController
@RequestMapping("/api/customers/auth")
public class CustomerAuthController {

    private final CustomerAccountService service;
    private final PasswordResetService passwordReset;

    public CustomerAuthController(CustomerAccountService service, PasswordResetService passwordReset) {
        this.service = service;
        this.passwordReset = passwordReset;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return service.login(request);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<java.util.Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordReset.requestReset(request.email());
        return ResponseEntity.accepted().body(java.util.Map.of("message",
                "If an account exists for this email, we’ve sent a link to reset the password. It is valid for 30 minutes."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordReset.reset(request.token(), request.password());
        return ResponseEntity.noContent().build();
    }
}
