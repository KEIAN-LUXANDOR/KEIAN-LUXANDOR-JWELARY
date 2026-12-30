package com.keianluxandor.backend.customer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * DEVELOPMENT ONLY: no email service is connected yet, so the reset link is written to the backend console.
 * Look for "PASSWORD RESET LINK" in the Spring Tool Suite console. Replace before launch (see LAUNCH-CHECKLIST).
 */
@Component
public class LoggingCustomerMailer implements CustomerMailer {

    private static final Logger LOG = LoggerFactory.getLogger(LoggingCustomerMailer.class);

    @Override
    public void sendPasswordReset(Customer customer, String resetLink, int validMinutes) {
        LOG.warn("PASSWORD RESET LINK for {} (valid {} minutes, email not connected yet): {}", customer.getEmail(), validMinutes, resetLink);
    }
}
