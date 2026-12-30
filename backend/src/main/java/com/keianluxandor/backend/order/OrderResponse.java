package com.keianluxandor.backend.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import com.keianluxandor.backend.customer.AddressDto;

/** An order as JSON, for the customer's own pages and for the admin panel. Prices in USD. */
public record OrderResponse(
        String id,                 // order number, e.g. KL-10001
        Long dbId,
        Instant createdAt,
        String status,
        String paymentStatus,
        String paymentMethod,
        String email,
        String customerId,
        String customerName,
        String currency,
        List<Item> items,
        AddressDto shippingAddress,
        BigDecimal subtotal,
        BigDecimal shipping,
        BigDecimal total,
        String trackingNumber,
        String notes,
        List<Event> timeline
) {
    public record Item(String productId, String variantId, String sku, String name, String metal, String size, String image,
                       int qty, BigDecimal unitPrice, BigDecimal lineTotal) {
    }

    public record Event(String status, Instant at, String note) {
    }
}
