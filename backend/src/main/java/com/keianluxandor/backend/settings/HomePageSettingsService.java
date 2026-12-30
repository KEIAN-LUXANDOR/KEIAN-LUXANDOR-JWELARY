package com.keianluxandor.backend.settings;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.product.ProductRepository;

/** Admin -> Home Page: which products show in "Pieces We Love". Kept in store_settings as "48,2,51". */
@Service
public class HomePageSettingsService {

    private static final String PRODUCTS = "home_product_ids";
    public static final int MAX_PRODUCTS = 24;

    private final StoreSettingRepository repository;
    private final ProductRepository products;

    public HomePageSettingsService(StoreSettingRepository repository, ProductRepository products) {
        this.repository = repository;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public HomePageSettings get() {
        return new HomePageSettings(repository.findById(PRODUCTS).map(StoreSetting::getValue).map(HomePageSettingsService::read).orElse(null));
    }

    @Transactional
    public HomePageSettings save(HomePageSettings request) {
        if (request.productIds() == null || request.productIds().stream().anyMatch(java.util.Objects::isNull)) {
            throw bad("Send the chosen products.");
        }
        List<Long> ids = request.productIds().stream().distinct().toList();
        if (ids.size() > MAX_PRODUCTS) {
            throw bad("Choose at most " + MAX_PRODUCTS + " products.");
        }
        if (products.findAllById(ids).size() != ids.size()) {
            throw bad("A chosen product no longer exists. Reload the page and try again.");
        }
        String text = ids.stream().map(String::valueOf).collect(Collectors.joining(","));
        StoreSetting setting = repository.findById(PRODUCTS).orElseGet(() -> new StoreSetting(PRODUCTS, text));
        setting.setValue(text);
        repository.save(setting);
        return new HomePageSettings(ids);
    }

    private static List<Long> read(String value) {
        return Arrays.stream(value.split(",")).map(String::trim).filter(s -> s.matches("\\d{1,18}")).map(Long::valueOf).distinct().toList();
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
