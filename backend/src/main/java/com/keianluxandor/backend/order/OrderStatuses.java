package com.keianluxandor.backend.order;

import java.util.Set;

/** Allowed values, same as the CHECK constraints in V009. */
public final class OrderStatuses {

    public static final String AWAITING_PAYMENT = "Awaiting Payment";

    public static final Set<String> ORDER = Set.of(AWAITING_PAYMENT, "Processing", "Shipped", "Delivered", "Cancelled", "Refunded");

    public static final Set<String> PAYMENT = Set.of("Pending", "Captured", "Refunded", "Failed");

    public static final Set<String> PAYMENT_METHODS = Set.of("card", "paypal", "bank-transfer");

    private OrderStatuses() {
    }
}
