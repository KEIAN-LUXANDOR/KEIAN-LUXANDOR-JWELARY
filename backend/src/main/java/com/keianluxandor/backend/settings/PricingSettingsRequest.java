
package com.keianluxandor.backend.settings;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record PricingSettingsRequest(

        @NotNull
        @DecimalMin(value = "0.0", inclusive = false)
        @Digits(integer = 10, fraction = 4)
        BigDecimal gold24kRatePerGram,

        @NotNull
        @DecimalMin(value = "0.0", inclusive = false)
        @Digits(integer = 10, fraction = 4)
        BigDecimal silver925RatePerGram,

        @NotNull
        @DecimalMin(value = "0.0", inclusive = false)
        @Digits(integer = 10, fraction = 4)
        BigDecimal diamondRatePerCarat,

        @NotNull
        @DecimalMin(value = "0.0")
        @Digits(integer = 10, fraction = 4)
        BigDecimal goldMakingChargePerGram,

        @NotNull
        @DecimalMin(value = "0.0")
        @Digits(integer = 10, fraction = 4)
        BigDecimal silverMakingChargePerGram

) {
}
