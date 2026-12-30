
package com.keianluxandor.backend.settings;

import com.keianluxandor.backend.product.ProductVariant;
import com.keianluxandor.backend.metal.MetalType;
import com.keianluxandor.backend.metal.Purity;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class JewelleryPriceCalculator {

    private static final int RATE_SCALE = 4;
    private static final int AMOUNT_SCALE = 2;

    private static final BigDecimal TWENTY_FOUR =
            new BigDecimal("24");

    private static final BigDecimal ZERO =
            BigDecimal.ZERO;

    private final JewelleryPricingService pricingService;

    public JewelleryPriceCalculator(
            JewelleryPricingService pricingService
    ) {
        this.pricingService = pricingService;
    }

    @Transactional(readOnly = true)
    public Calculation calculate(ProductVariant variant) {

        if (variant == null) {
            throw new IllegalArgumentException(
                    "Product variant is required."
            );
        }

        BigDecimal metalWeight = variant.getMetalWeight();

        if (metalWeight == null || metalWeight.compareTo(ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Metal weight must be greater than zero for calculated pricing."
            );
        }

        MetalType metalType = variant.getMetalType();
        Purity purity = variant.getPurity();

        if (metalType == null || purity == null) {
            throw new IllegalArgumentException(
                    "Metal type and purity are required for calculated pricing."
            );
        }

        PricingSettingsResponse rates =
                pricingService.getPricingSettings();

        String metalName = metalType.getName();
        String purityName = purity.getName();

        BigDecimal baseMetalRate;
        BigDecimal purityMultiplier;
        BigDecimal metalRate;
        BigDecimal makingRate;

        if (metalName != null && metalName.toLowerCase().contains("gold")) {

            baseMetalRate = requireRate(
                    rates.gold24kRatePerGram(),
                    "24K gold rate per gram"
            );

            makingRate = requireRate(
                    rates.goldMakingChargePerGram(),
                    "Gold making charge per gram"
            );

            int karat = extractKarat(purityName);

            purityMultiplier = BigDecimal.valueOf(karat)
                    .divide(TWENTY_FOUR, 8, RoundingMode.HALF_UP);

            metalRate = baseMetalRate
                    .multiply(purityMultiplier)
                    .setScale(RATE_SCALE, RoundingMode.HALF_UP);

        } else if (metalName != null
                && metalName.equalsIgnoreCase("Silver")) {

            if (purityName == null
                    || !purityName.trim().equalsIgnoreCase("925")) {
                throw new IllegalArgumentException(
                        "Silver pricing currently supports 925 purity only."
                );
            }

            baseMetalRate = requireRate(
                    rates.silver925RatePerGram(),
                    "925 silver rate per gram"
            );

            makingRate = requireRate(
                    rates.silverMakingChargePerGram(),
                    "Silver making charge per gram"
            );

            purityMultiplier = BigDecimal.ONE;
            metalRate = baseMetalRate;

        } else {
            throw new IllegalArgumentException(
                    "Unsupported metal type for calculated pricing: "
                            + metalName
            );
        }

        BigDecimal diamondRate = requireRate(
                rates.diamondRatePerCarat(),
                "Diamond rate per carat"
        );

        BigDecimal diamondWeight = variant.getDiamondWeight() == null
                ? ZERO
                : variant.getDiamondWeight();

        if (diamondWeight.compareTo(ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Diamond weight cannot be negative."
            );
        }

        BigDecimal metalCost = baseMetalRate
                .multiply(purityMultiplier)
                .multiply(metalWeight)
                .setScale(AMOUNT_SCALE, RoundingMode.HALF_UP);

        BigDecimal diamondCost = diamondRate
                .multiply(diamondWeight)
                .setScale(AMOUNT_SCALE, RoundingMode.HALF_UP);

        BigDecimal calculatedMakingCharge = makingRate
                .multiply(metalWeight)
                .setScale(AMOUNT_SCALE, RoundingMode.HALF_UP);

        BigDecimal calculatedTotal = metalCost
                .add(diamondCost)
                .add(calculatedMakingCharge)
                .setScale(AMOUNT_SCALE, RoundingMode.HALF_UP);

        return new Calculation(
                baseMetalRate,
                purityMultiplier,
                metalRate,
                metalCost,
                diamondRate,
                diamondCost,
                makingRate,
                calculatedMakingCharge,
                calculatedTotal
        );
    }

    private BigDecimal requireRate(
            BigDecimal rate,
            String rateName
    ) {

        if (rate == null) {
            throw new IllegalStateException(
                    rateName + " has not been configured in Admin Settings."
            );
        }

        if (rate.compareTo(ZERO) < 0) {
            throw new IllegalStateException(
                    rateName + " cannot be negative."
            );
        }

        return rate;
    }

    private int extractKarat(String purityName) {

        if (purityName == null) {
            throw new IllegalArgumentException(
                    "Gold purity is required."
            );
        }

        String value = purityName.trim()
                .toUpperCase()
                .replace("K", "");

        try {
            int karat = Integer.parseInt(value);

            if (karat != 9 && karat != 14 && karat != 18) {
                throw new IllegalArgumentException(
                        "Unsupported gold purity: " + purityName
                );
            }

            return karat;

        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(
                    "Invalid gold purity: " + purityName
            );
        }
    }

    public record Calculation(
            BigDecimal baseMetalRatePerGram,
            BigDecimal metalPurityMultiplier,
            BigDecimal metalRatePerGram,
            BigDecimal metalCost,
            BigDecimal diamondRatePerCarat,
            BigDecimal diamondCost,
            BigDecimal makingChargeRatePerGram,
            BigDecimal calculatedMakingCharge,
            BigDecimal calculatedTotal
    ) {
    }
}
