package com.keianluxandor.backend.settings;

import java.util.List;

/**
 * The products of the home page row "Pieces We Love", in the order they show.
 * null = never chosen yet (the website picks some itself); an empty list = the row is hidden.
 */
public record HomePageSettings(List<Long> productIds) {
}
