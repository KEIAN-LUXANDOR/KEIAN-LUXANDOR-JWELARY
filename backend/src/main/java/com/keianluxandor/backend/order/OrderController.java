package com.keianluxandor.backend.order;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.customer.CustomerAccountService;

import jakarta.validation.Valid;

/**
 * Checkout: POST /api/orders (guests and signed-in customers). With a customer token the order is linked to the account.
 * Answers 201 with the order (number like KL-10001, status "Awaiting Payment").
 */
@RestController
public class OrderController {

    private final OrderService orders;
    private final CustomerAccountService accounts;

    public OrderController(OrderService orders, CustomerAccountService accounts) {
        this.orders = orders;
        this.accounts = accounts;
    }

    @PostMapping("/api/orders")
    public ResponseEntity<OrderResponse> place(@AuthenticationPrincipal UserDetails principal, @Valid @RequestBody OrderRequest request) {
        Long customerId = null;
        if (principal != null && principal.getUsername().startsWith("customer:")) {
            customerId = CustomerAccountService.customerId(principal);
            accounts.active(customerId);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(orders.place(request, customerId));
    }
}
