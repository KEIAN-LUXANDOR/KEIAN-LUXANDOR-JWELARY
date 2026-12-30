package com.keianluxandor.backend.customer;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** JSON shapes for customer sign-up, sign-in and profile. */
public final class CustomerDtos {

    private CustomerDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 80) String firstName,
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 128) String password
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {
    }

    public record ForgotPasswordRequest(@NotBlank @Email @Size(max = 254) String email) {
    }

    public record ResetPasswordRequest(
            @NotBlank @Size(max = 200) String token,
            @NotBlank @Size(min = 8, max = 128) String password
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {
    }

    public record ProfileRequest(
            @NotBlank @Size(max = 80) String firstName,
            @NotBlank @Size(max = 80) String lastName,
            @Size(max = 40) String phone
    ) {
    }

    /** The customer as the website sees it. */
    public record CustomerResponse(String id, String firstName, String lastName, String email, String phone) {
        public static CustomerResponse of(Customer c) {
            return new CustomerResponse(String.valueOf(c.getId()), c.getFirstName(), c.getLastName(), c.getEmail(), c.getPhone() == null ? "" : c.getPhone());
        }
    }

    /** Answer to sign-up / sign-in. The website's server keeps accessToken in an httpOnly cookie. */
    public record AuthResponse(String accessToken, String tokenType, long expiresIn, CustomerResponse customer) {
    }
}
