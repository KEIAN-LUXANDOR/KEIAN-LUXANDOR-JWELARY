package com.keianluxandor.backend.settings;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

/** Body of PUT /api/admin/settings/exchange-rate: { "usdToInr": 96.2 } */
public record ExchangeRateRequest(
		@NotNull(message = "Enter the exchange rate")
		@DecimalMin(value = "1", message = "The rate must be at least 1")
		@DecimalMax(value = "10000", message = "The rate must be at most 10000")
		@Digits(integer = 5, fraction = 4, message = "Use at most 4 decimal places")
		BigDecimal usdToInr) {
}
