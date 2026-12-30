package com.keianluxandor.backend.customer;

/**
 * Sends emails to customers. Today: LoggingCustomerMailer writes the message to the backend console.
 * Replace it with a real email service (SMTP, Amazon SES, SendGrid, Azure Communication Services …) before launch.
 */
public interface CustomerMailer {

    void sendPasswordReset(Customer customer, String resetLink, int validMinutes);
}
