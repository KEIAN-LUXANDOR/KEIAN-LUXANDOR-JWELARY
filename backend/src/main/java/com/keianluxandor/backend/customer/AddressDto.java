package com.keianluxandor.backend.customer;

import com.keianluxandor.backend.common.Countries;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** An address as JSON. Same field names as the website: firstName, lastName, line1, line2, city, state, zip, country, phone. */
public record AddressDto(
        String id,
        @NotBlank @Size(max = 80) String firstName,
        @NotBlank @Size(max = 80) String lastName,
        @NotBlank @Size(max = 200) String line1,
        @Size(max = 200) String line2,
        @NotBlank @Size(max = 100) String city,
        @Size(max = 100) String state,
        @Size(max = 20) String zip,
        @NotBlank @Size(max = 80) String country,
        @Size(max = 40) String phone,
        Boolean isDefault
) {
    /** Country from the list, and the state and postal code that fit it; otherwise 400. */
    public void check() {
        Countries.check(country, state, zip);
    }

    /** Some countries (Hong Kong, UAE…) have no postal codes; the column is NOT NULL, so that is "". */
    public String zipOrEmpty() {
        return zip == null ? "" : zip.trim();
    }

    /** Same place and person, whatever its id and default mark. */
    boolean sameAs(AddressDto o) {
        return key().equals(o.key());
    }

    private java.util.List<String> key() {
        return java.util.stream.Stream.of(firstName, lastName, line1, line2, city, state, zip, country, phone).map(s -> s == null ? "" : s.trim()).toList();
    }

    static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
