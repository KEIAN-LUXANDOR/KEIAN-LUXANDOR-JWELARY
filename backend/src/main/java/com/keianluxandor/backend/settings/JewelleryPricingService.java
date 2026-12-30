
package com.keianluxandor.backend.settings;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class JewelleryPricingService {

    private static final String GOLD_RATE = "gold_24k_per_gram";
    private static final String SILVER_RATE = "silver_925_per_gram";
    private static final String DIAMOND_RATE = "diamond_per_carat";
    private static final String GOLD_MAKING_RATE = "gold_making_per_gram";
    private static final String SILVER_MAKING_RATE = "silver_making_per_gram";

    private final StoreSettingRepository repository;

    public JewelleryPricingService(StoreSettingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public PricingSettingsResponse getPricingSettings() {

        BigDecimal goldRate = getValue(GOLD_RATE);
        BigDecimal silverRate = getValue(SILVER_RATE);
        BigDecimal diamondRate = getValue(DIAMOND_RATE);
        BigDecimal goldMakingRate = getValue(GOLD_MAKING_RATE);
        BigDecimal silverMakingRate = getValue(SILVER_MAKING_RATE);

        Instant updatedAt = getLatestUpdatedAt();

        return new PricingSettingsResponse(
                goldRate,
                silverRate,
                diamondRate,
                goldMakingRate,
                silverMakingRate,
                updatedAt
        );
    }

    @Transactional
    public PricingSettingsResponse savePricingSettings(
            PricingSettingsRequest request
    ) {

        saveValue(GOLD_RATE, request.gold24kRatePerGram());
        saveValue(SILVER_RATE, request.silver925RatePerGram());
        saveValue(DIAMOND_RATE, request.diamondRatePerCarat());
        saveValue(GOLD_MAKING_RATE, request.goldMakingChargePerGram());
        saveValue(SILVER_MAKING_RATE, request.silverMakingChargePerGram());

        return getPricingSettings();
    }

    private BigDecimal getValue(String key) {
        return repository.findById(key)
                .map(setting -> new BigDecimal(setting.getValue()))
                .orElse(null);
    }

    private void saveValue(String key, BigDecimal value) {
        StoreSetting setting = repository.findById(key)
                .orElseGet(() -> new StoreSetting(key, value.toPlainString()));

        setting.setValue(value.toPlainString());
        repository.save(setting);
    }

    private Instant getLatestUpdatedAt() {
        List<StoreSetting> settings = repository.findAllById(List.of(
                GOLD_RATE,
                SILVER_RATE,
                DIAMOND_RATE,
                GOLD_MAKING_RATE,
                SILVER_MAKING_RATE
        ));

        return settings.stream()
                .map(StoreSetting::getUpdatedAt)
                .filter(value -> value != null)
                .max(Instant::compareTo)
                .orElse(null);
    }
}
