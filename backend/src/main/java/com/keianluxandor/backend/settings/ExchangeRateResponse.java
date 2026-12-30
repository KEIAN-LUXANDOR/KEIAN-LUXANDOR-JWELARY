package com.keianluxandor.backend.settings;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Today's exchange rate, as the website and admin panel read it.
 * { "usdToInr": 96.2, "usdToInrUpdatedAt": "2026-12-14T05:00:00Z" }
 */
public record ExchangeRateResponse(BigDecimal usdToInr, Instant usdToInrUpdatedAt) {
}
