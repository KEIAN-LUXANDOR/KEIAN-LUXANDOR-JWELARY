
package com.keianluxandor.backend.settings;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads and saves settings staff change from the admin panel. */
@Service
public class StoreSettingsService {

        /** Rupees per US dollar. Product prices are in INR; the website divides by this to show USD. */
        static final String USD_TO_INR = "usd_to_inr";

        /** Used only if the row is missing; Flyway migration V002 creates the store_settings table and default row. */
        static final BigDecimal DEFAULT_USD_TO_INR = new BigDecimal("96");

        private final StoreSettingRepository repository;

        public StoreSettingsService(StoreSettingRepository repository) {
                this.repository = repository;
        }

        @Transactional(readOnly = true)
        public ExchangeRateResponse getExchangeRate() {
                return repository.findById(USD_TO_INR)
                                .map(s -> new ExchangeRateResponse(parse(s.getValue()), s.getUpdatedAt()))
                                .orElse(new ExchangeRateResponse(DEFAULT_USD_TO_INR, null));
        }

        @Transactional
        public ExchangeRateResponse saveExchangeRate(BigDecimal usdToInr) {
                String value = usdToInr.stripTrailingZeros().toPlainString();
                StoreSetting setting = repository.findById(USD_TO_INR)
                                .orElseGet(() -> new StoreSetting(USD_TO_INR, value));
                setting.setValue(value);
                StoreSetting saved = repository.save(setting);
                return new ExchangeRateResponse(parse(saved.getValue()), saved.getUpdatedAt());
        }

        // A broken value in the table must not take the website down: fall back to the default.
        private static BigDecimal parse(String value) {
                try {
                        BigDecimal rate = new BigDecimal(value.trim());
                        return rate.signum() > 0 ? rate : DEFAULT_USD_TO_INR;
                } catch (NumberFormatException | NullPointerException e) {
                        return DEFAULT_USD_TO_INR;
                }
        }

}
