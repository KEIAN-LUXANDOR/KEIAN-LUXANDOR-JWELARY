package com.keianluxandor.backend.settings;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Shipping charges (Admin -> Settings), kept in store_settings. Until saved there, the defaults below apply. */
@Service
public class ShippingSettingsService {

    private static final String FREE_FROM = "shipping_free_from_usd";
    private static final String US = "shipping_us_usd";
    private static final String INTERNATIONAL = "shipping_international_usd";

    private final StoreSettingRepository repository;

    public ShippingSettingsService(StoreSettingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public ShippingSettings get() {
        return new ShippingSettings(read(FREE_FROM, "500"), read(US, "25"), read(INTERNATIONAL, "60"));
    }

    @Transactional
    public ShippingSettings save(ShippingSettings s) {
        write(FREE_FROM, s.freeFromUsd());
        write(US, s.usUsd());
        write(INTERNATIONAL, s.internationalUsd());
        return get();
    }

    // A broken value in the table must not stop orders: fall back to the default.
    private BigDecimal read(String key, String fallback) {
        String value = repository.findById(key).map(StoreSetting::getValue).orElse(fallback);
        try {
            BigDecimal n = new BigDecimal(value.trim());
            return n.signum() < 0 ? new BigDecimal(fallback) : n;
        } catch (NumberFormatException e) {
            return new BigDecimal(fallback);
        }
    }

    private void write(String key, BigDecimal value) {
        String text = value.setScale(0).toPlainString();
        StoreSetting setting = repository.findById(key).orElseGet(() -> new StoreSetting(key, text));
        setting.setValue(text);
        repository.save(setting);
    }
}
