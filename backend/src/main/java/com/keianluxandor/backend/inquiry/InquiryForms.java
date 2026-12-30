package com.keianluxandor.backend.inquiry;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * The website's forms. "website" is a hidden field people never see: only robots fill it in,
 * and what they send is answered politely but not saved.
 */
public final class InquiryForms {

    private static final String PHONE = "^$|^[0-9 ()+.-]{7,40}$";

    private InquiryForms() {
    }

    public record ContactRequest(
            @NotBlank @Size(max = 160) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @Pattern(regexp = PHONE, message = "is not a valid phone number") String phone,
            @Size(max = 80) String topic,
            @NotBlank @Size(min = 10, max = 4000) String message,
            String website) {
    }

    public record AppointmentRequest(
            @NotBlank @Size(max = 80) String firstName,
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Email @Size(max = 254) String email,
            @Pattern(regexp = PHONE, message = "is not a valid phone number") String phone,
            @NotBlank @Pattern(regexp = "Video call|Phone call") String meetingType,
            LocalDate preferredDate,
            @Pattern(regexp = "Morning|Afternoon|Evening") String preferredTime,
            @Size(max = 60) String timeZone,
            @Size(max = 4000) String comments,
            String website) {
    }

    public record NewsletterRequest(@NotBlank @Email @Size(max = 254) String email, String website) {
    }
}
