
package com.keianluxandor.backend.settings;

import java.math.BigDecimal;
import java.time.Instant;

public record PricingSettingsResponse(

        BigDecimal gold24kRatePerGram,

        BigDecimal silver925RatePerGram,

        BigDecimal diamondRatePerCarat,

        BigDecimal goldMakingChargePerGram,

        BigDecimal silverMakingChargePerGram,

        Instant updatedAt

) {
}
