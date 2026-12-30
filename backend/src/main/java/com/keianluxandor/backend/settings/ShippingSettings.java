package com.keianluxandor.backend.settings;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

/**
 * What shipping costs, in whole US dollars. Orders of freeFromUsd or more ship free; 0 = every order ships free.
 * Example: { "freeFromUsd": 500, "usUsd": 25, "internationalUsd": 60 }
 */
public record ShippingSettings(
        @NotNull(message = "is required") @DecimalMin(value = "0", message = "can't be negative") @DecimalMax(value = "100000", message = "is too high")
        @Digits(integer = 6, fraction = 0, message = "must be whole dollars") BigDecimal freeFromUsd,
        @NotNull(message = "is required") @DecimalMin(value = "0", message = "can't be negative") @DecimalMax(value = "1000", message = "is too high")
        @Digits(integer = 4, fraction = 0, message = "must be whole dollars") BigDecimal usUsd,
        @NotNull(message = "is required") @DecimalMin(value = "0", message = "can't be negative") @DecimalMax(value = "1000", message = "is too high")
        @Digits(integer = 4, fraction = 0, message = "must be whole dollars") BigDecimal internationalUsd
) {
    /** The charge for an order. The website shows the same (frontend lib/shop/shipping.ts), but this one counts. */
    public BigDecimal chargeFor(String country, BigDecimal subtotalUsd) {
        if (subtotalUsd.compareTo(freeFromUsd) >= 0) {
            return BigDecimal.ZERO;
        }
        return "United States".equalsIgnoreCase(country == null ? "" : country.trim()) ? usUsd : internationalUsd;
    }
}
