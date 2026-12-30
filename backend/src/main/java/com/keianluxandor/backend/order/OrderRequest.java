package com.keianluxandor.backend.order;

import java.util.List;

import com.keianluxandor.backend.customer.AddressDto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Body of POST /api/orders. The browser only says WHAT is bought; the backend looks up every price itself.
 * Example: { "email": "a@b.com", "paymentMethod": "card",
 *            "items": [{ "productId": 2, "metal": "18K Yellow Gold", "size": "6", "qty": 1 }],
 *            "shippingAddress": { "firstName": "…", "lastName": "…", "line1": "…", "city": "…", "zip": "…", "country": "United States" } }
 */
public record OrderRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank String paymentMethod,
        @NotEmpty @Size(max = 50) List<@Valid Item> items,
        @NotNull @Valid AddressDto shippingAddress
) {
    public record Item(
            @NotNull Long productId,
            @Size(max = 100) String metal,
            @Size(max = 30) String size,
            @Min(1) @Max(20) int qty
    ) {
    }
}
