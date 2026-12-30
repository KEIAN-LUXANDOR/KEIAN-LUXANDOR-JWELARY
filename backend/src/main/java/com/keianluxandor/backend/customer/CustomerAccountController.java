package com.keianluxandor.backend.customer;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.customer.CustomerDtos.CustomerResponse;
import com.keianluxandor.backend.customer.CustomerDtos.ProfileRequest;
import com.keianluxandor.backend.order.OrderResponse;
import com.keianluxandor.backend.order.OrderService;

import jakarta.validation.Valid;

/** The signed-in customer's own data. Needs a customer token (SecurityConfig: ROLE_CUSTOMER). */
@RestController
@RequestMapping("/api/customers/me")
public class CustomerAccountController {

    private final CustomerAccountService accounts;
    private final OrderService orders;
    private final CustomerCartService carts;
    private final CustomerWishlistService wishlists;

    public CustomerAccountController(CustomerAccountService accounts, OrderService orders, CustomerCartService carts,
            CustomerWishlistService wishlists) {
        this.accounts = accounts;
        this.orders = orders;
        this.carts = carts;
        this.wishlists = wishlists;
    }

    @GetMapping
    public CustomerResponse me(@AuthenticationPrincipal UserDetails principal) {
        return accounts.me(CustomerAccountService.customerId(principal));
    }

    @PutMapping
    public CustomerResponse updateProfile(@AuthenticationPrincipal UserDetails principal, @Valid @RequestBody ProfileRequest request) {
        return accounts.updateProfile(CustomerAccountService.customerId(principal), request);
    }

    /** PUT /api/customers/me/password { currentPassword, newPassword } → a new sign-in (AuthResponse). */
    @PutMapping("/password")
    public com.keianluxandor.backend.customer.CustomerDtos.AuthResponse changePassword(@AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody com.keianluxandor.backend.customer.CustomerDtos.ChangePasswordRequest request) {
        return accounts.changePassword(CustomerAccountService.customerId(principal), request.currentPassword(), request.newPassword());
    }

    @GetMapping("/addresses")
    public List<AddressDto> addresses(@AuthenticationPrincipal UserDetails principal) {
        return accounts.addresses(CustomerAccountService.customerId(principal));
    }

    @PutMapping("/addresses")
    public List<AddressDto> saveAddresses(@AuthenticationPrincipal UserDetails principal, @RequestBody List<@Valid AddressDto> list) {
        return accounts.saveAddresses(CustomerAccountService.customerId(principal), list);
    }

    /** The saved shopping bag: [{ productId, metal, size, qty }]. */
    @GetMapping("/cart")
    public List<CartLine> cart(@AuthenticationPrincipal UserDetails principal) {
        return carts.get(activeId(principal));
    }

    /** Replaces the saved bag. */
    @PutMapping("/cart")
    public List<CartLine> saveCart(@AuthenticationPrincipal UserDetails principal, @RequestBody List<@Valid CartLine> lines) {
        return carts.replace(activeId(principal), lines);
    }

    /** At sign-in: adds the bag filled before signing in to the saved one, and returns the result. */
    @PostMapping("/cart/merge")
    public List<CartLine> mergeCart(@AuthenticationPrincipal UserDetails principal, @RequestBody List<@Valid CartLine> lines) {
        return carts.merge(activeId(principal), lines);
    }

    /** The saved wishlist: product ids. */
    @GetMapping("/wishlist")
    public List<Long> wishlist(@AuthenticationPrincipal UserDetails principal) {
        return wishlists.get(activeId(principal));
    }

    /** Replaces the saved wishlist. */
    @PutMapping("/wishlist")
    public List<Long> saveWishlist(@AuthenticationPrincipal UserDetails principal, @RequestBody List<Long> productIds) {
        return wishlists.replace(activeId(principal), productIds);
    }

    /** At sign-in: adds the hearts given before signing in, and returns the result. */
    @PostMapping("/wishlist/merge")
    public List<Long> mergeWishlist(@AuthenticationPrincipal UserDetails principal, @RequestBody List<Long> productIds) {
        return wishlists.merge(activeId(principal), productIds);
    }

    private Long activeId(UserDetails principal) {
        Long id = CustomerAccountService.customerId(principal);
        accounts.active(id);
        return id;
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(@AuthenticationPrincipal UserDetails principal) {
        Long id = CustomerAccountService.customerId(principal);
        accounts.active(id);
        return orders.forCustomer(id);
    }

    /** One order by its number, e.g. KL-10001. 404 if it isn't this customer's. */
    @GetMapping("/orders/{orderNumber}")
    public OrderResponse order(@AuthenticationPrincipal UserDetails principal, @PathVariable String orderNumber) {
        Long id = CustomerAccountService.customerId(principal);
        accounts.active(id);
        return orders.forCustomer(id, orderNumber);
    }
}
