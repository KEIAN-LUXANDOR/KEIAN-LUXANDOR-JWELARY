package com.keianluxandor.backend.customer;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.customer.CustomerDtos.AuthResponse;
import com.keianluxandor.backend.customer.CustomerDtos.CustomerResponse;
import com.keianluxandor.backend.customer.CustomerDtos.LoginRequest;
import com.keianluxandor.backend.customer.CustomerDtos.ProfileRequest;
import com.keianluxandor.backend.customer.CustomerDtos.RegisterRequest;
import com.keianluxandor.backend.security.JwtService;
import com.keianluxandor.backend.security.LoginLimiter;

/** Sign-up, sign-in, profile and address book of website customers. */
@Service
public class CustomerAccountService {

    /** Compared against when the email is unknown, so a wrong email takes as long as a wrong password. */
    private final String dummyHash;

    private final CustomerRepository customers;
    private final CustomerAddressRepository addresses;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginLimiter limiter;

    public CustomerAccountService(CustomerRepository customers, CustomerAddressRepository addresses, PasswordEncoder passwordEncoder, JwtService jwtService, LoginLimiter limiter) {
        this.customers = customers;
        this.addresses = addresses;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.limiter = limiter;
        this.dummyHash = passwordEncoder.encode(java.util.UUID.randomUUID().toString());
    }

    /** "customer:12" (set by JwtAuthenticationFilter) → 12. */
    public static Long customerId(UserDetails principal) {
        if (principal == null || !principal.getUsername().startsWith("customer:")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in.");
        }
        return Long.valueOf(principal.getUsername().substring("customer:".length()));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (customers.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists. Please sign in.");
        }
        Customer customer = new Customer(request.firstName().trim(), request.lastName().trim(), email, passwordEncoder.encode(request.password()));
        customers.saveAndFlush(customer);
        return authResponse(customer);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        limiter.attempt(limitKey(email));
        Customer customer = customers.findByEmail(email).orElse(null);
        boolean ok = passwordEncoder.matches(request.password(), customer == null ? dummyHash : customer.getPasswordHash());
        if (customer == null || !ok) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        }
        limiter.success(limitKey(email));
        if (customer.isBlocked()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account is blocked. Please contact us.");
        }
        return authResponse(customer);
    }

    /** Signed-in customer changes their password; answers a fresh sign-in (older ones on other devices end). */
    @Transactional
    public AuthResponse changePassword(Long customerId, String currentPassword, String newPassword) {
        Customer customer = active(customerId);
        limiter.attempt(limitKey(customer.getEmail()));
        if (!passwordEncoder.matches(currentPassword, customer.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your current password is not correct.");
        }
        limiter.success(limitKey(customer.getEmail()));
        customer.changePassword(passwordEncoder.encode(newPassword));
        customers.save(customer);
        return authResponse(customer);
    }

    @Transactional(readOnly = true)
    public CustomerResponse me(Long customerId) {
        return CustomerResponse.of(active(customerId));
    }

    @Transactional
    public CustomerResponse updateProfile(Long customerId, ProfileRequest request) {
        Customer customer = active(customerId);
        customer.updateProfile(request.firstName().trim(), request.lastName().trim(), AddressDto.blankToNull(request.phone()));
        customers.save(customer);
        return CustomerResponse.of(customer);
    }

    @Transactional(readOnly = true)
    public List<AddressDto> addresses(Long customerId) {
        active(customerId);
        return addresses.findByCustomerIdOrderByPositionAscIdAsc(customerId).stream().map(CustomerAddress::toDto).toList();
    }

    /** Replaces the whole address book (the website always sends the full list). One address is the default. */
    @Transactional
    public List<AddressDto> saveAddresses(Long customerId, List<AddressDto> list) {
        active(customerId);
        if (list.size() > 20) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You can save up to 20 addresses.");
        }
        // Only new or changed addresses are checked, so an old one never blocks adding, removing or choosing a default.
        List<AddressDto> before = addresses.findByCustomerIdOrderByPositionAscIdAsc(customerId).stream().map(CustomerAddress::toDto).toList();
        list.stream().filter(a -> before.stream().noneMatch(a::sameAs)).forEach(AddressDto::check);
        addresses.deleteByCustomerId(customerId);
        addresses.flush();
        int defaultIndex = 0;
        for (int i = 0; i < list.size(); i++) {
            if (Boolean.TRUE.equals(list.get(i).isDefault())) {
                defaultIndex = i;
                break;
            }
        }
        List<CustomerAddress> saved = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            saved.add(addresses.save(new CustomerAddress(customerId, list.get(i), i == defaultIndex, i + 1)));
        }
        return saved.stream().map(CustomerAddress::toDto).toList();
    }

    /** The customer, or 401 if the account no longer exists / is blocked (the website then signs them out). */
    public Customer active(Long customerId) {
        Customer customer = customers.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
        if (customer.isBlocked()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "This account is blocked. Please contact us.");
        }
        return customer;
    }

    private AuthResponse authResponse(Customer customer) {
        return new AuthResponse(jwtService.generateCustomerToken(customer.getId(), customer.getPasswordVersion()), "Bearer", jwtService.getExpirationMs() / 1000, CustomerResponse.of(customer));
    }

    /** Key for LoginLimiter: one count per customer email, separate from the admin's. */
    static String limitKey(String email) {
        return "customer:" + email;
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
