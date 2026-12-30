package com.keianluxandor.backend.customer;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** One line of a customer's saved bag. The website loads the product (name, photo, today's price) by its id. */
public record CartLine(
        @NotNull Long productId,
        @Size(max = 100) String metal,
        @Size(max = 30) String size,
        int qty
) {
}
