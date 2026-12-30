package com.keianluxandor.backend.settings;

import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Pictures of the header, home page and footer (Admin -> Pages), one row each in store_settings:
 * "image_beads" = "/media/….webp". A place without a row shows the website's own picture.
 * The places are listed on the website in lib/shop/siteImages.ts.
 */
@Service
public class SiteImagesService {

    private static final String PREFIX = "image_";

    private static final Pattern PLACE = Pattern.compile(
            "header_logo|footer_logo|hero|hero_phone|category_(rings|earrings|necklaces|bracelets|pendants)"
                    + "|story_(proposal|gift)|craft|beads|menu_[a-z0-9-]{1,40}");

    /** A picture of this website ("/media/…") or a full https address, without spaces, quotes or brackets. */
    private static final Pattern ADDRESS = Pattern.compile("(/(?!/)|https://)[^\\s\"'<>\\\\]{1,480}");

    private final StoreSettingRepository repository;

    public SiteImagesService(StoreSettingRepository repository) {
        this.repository = repository;
    }

    /** { "beads": "/media/….webp" } — only the places that were changed. */
    @Transactional(readOnly = true)
    public Map<String, String> get() {
        Map<String, String> images = new TreeMap<>();
        for (StoreSetting s : repository.findAll()) {
            if (s.getKey().startsWith(PREFIX)) {
                images.put(s.getKey().substring(PREFIX.length()), s.getValue());
            }
        }
        return images;
    }

    /** Changes only the places that are sent. An empty value puts the website's own picture back. */
    @Transactional
    public Map<String, String> save(Map<String, String> changes) {
        changes.forEach((place, url) -> {
            if (!PLACE.matcher(place).matches()) {
                throw bad("Unknown picture place: " + place);
            }
            String key = PREFIX + place;
            if (url == null || url.isBlank()) {
                repository.findById(key).ifPresent(repository::delete);
                return;
            }
            String address = url.trim();
            if (!ADDRESS.matcher(address).matches()) {
                throw bad("This picture address can't be used. Upload the picture again.");
            }
            StoreSetting setting = repository.findById(key).orElseGet(() -> new StoreSetting(key, address));
            setting.setValue(address);
            repository.save(setting);
        });
        repository.flush();
        return get();
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
