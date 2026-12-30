package com.keianluxandor.backend.common;

import java.io.IOException;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Countries we deliver to, with their states and postal-code format (resources/countries.json).
 * The website uses the same file (frontend/src/config/countries.json): change both together.
 */
public final class Countries {

    record State(String value, String name) {
    }

    record Postal(String label, String pattern, String example) {
    }

    record Country(String code, String name, Postal postal, String stateLabel, List<State> states) {
    }

    private static final Map<String, Country> BY_NAME = load();

    private Countries() {
    }

    /** 400 with a readable reason when the country is not in the list, or its state or postal code is wrong. */
    public static void check(String country, String state, String zip) {
        Country found = BY_NAME.get(key(country));
        if (found == null) {
            throw bad("Please choose a country from the list.");
        }
        if (found.states() != null) {
            String wanted = key(state);
            if (found.states().stream().noneMatch(s -> key(s.value()).equals(wanted) || key(s.name()).equals(wanted))) {
                throw bad("Please choose a " + found.stateLabel().toLowerCase(Locale.ROOT) + " from the list.");
            }
        }
        Postal postal = found.postal();
        if (postal != null && !Pattern.compile(postal.pattern(), Pattern.CASE_INSENSITIVE).matcher(zip == null ? "" : zip.trim()).matches()) {
            throw bad("Please enter a valid " + postal.label() + ", like " + postal.example() + ".");
        }
    }

    private static String key(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }

    private static ResponseStatusException bad(String reason) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, reason);
    }

    private static Map<String, Country> load() {
        try (InputStream in = new ClassPathResource("countries.json").getInputStream()) {
            Country[] all = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build().readValue(in, Country[].class);
            Map<String, Country> map = new LinkedHashMap<>();
            for (Country c : all) {
                map.put(key(c.name()), c);
            }
            return map;
        } catch (IOException e) {
            throw new IllegalStateException("countries.json could not be read", e);
        }
    }
}
