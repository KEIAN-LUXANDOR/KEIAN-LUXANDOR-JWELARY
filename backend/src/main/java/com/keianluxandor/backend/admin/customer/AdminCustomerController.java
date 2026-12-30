package com.keianluxandor.backend.admin.customer;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.customer.Customer;
import com.keianluxandor.backend.customer.CustomerAddress;
import com.keianluxandor.backend.customer.CustomerAddressRepository;
import com.keianluxandor.backend.customer.CustomerRepository;

/**
 * Admin → Customers (admin token only). Passwords are never sent.
 * GET /api/admin/customers · GET /api/admin/customers/{id}
 * PUT /api/admin/customers/{id} { status?: "active"|"blocked", notes?, marketingOptIn? }
 */
@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    public record CustomerRow(String id, String firstName, String lastName, String email, String phone, String city, String state,
                              String country, Instant createdAt, String status, boolean marketingOptIn, String notes) {
    }

    public record UpdateRequest(String status, String notes, Boolean marketingOptIn) {
    }

    private final CustomerRepository customers;
    private final CustomerAddressRepository addresses;

    public AdminCustomerController(CustomerRepository customers, CustomerAddressRepository addresses) {
        this.customers = customers;
        this.addresses = addresses;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<CustomerRow> list() {
        Map<Long, CustomerAddress> mainAddress = addresses.findAll().stream()
                .sorted((a, b) -> Boolean.compare(b.isDefaultAddress(), a.isDefaultAddress()))
                .collect(Collectors.toMap(CustomerAddress::getCustomerId, a -> a, (first, second) -> first));
        return customers.findAllByOrderByCreatedAtDesc().stream().map(c -> row(c, mainAddress.get(c.getId()))).toList();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public CustomerRow get(@PathVariable Long id) {
        Customer c = find(id);
        return row(c, addresses.findByCustomerIdOrderByPositionAscIdAsc(id).stream()
                .filter(CustomerAddress::isDefaultAddress).findFirst().orElse(null));
    }

    @PutMapping("/{id}")
    @Transactional
    public CustomerRow update(@PathVariable Long id, @RequestBody UpdateRequest request) {
        if (request.status() != null && !List.of("active", "blocked").contains(request.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be active or blocked.");
        }
        Customer c = find(id);
        c.updateByAdmin(request.status(), request.notes(), request.marketingOptIn());
        customers.save(c);
        return get(id);
    }

    private Customer find(Long id) {
        return customers.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found. ID: " + id));
    }

    private static CustomerRow row(Customer c, CustomerAddress a) {
        var dto = a == null ? null : a.toDto();
        return new CustomerRow(String.valueOf(c.getId()), c.getFirstName(), c.getLastName(), c.getEmail(), c.getPhone() == null ? "" : c.getPhone(),
                dto == null ? "" : dto.city(), dto == null ? "" : dto.state(), dto == null ? "" : dto.country(),
                c.getCreatedAt(), c.getStatus(), Boolean.TRUE.equals(c.getMarketingOptIn()), c.getNotes() == null ? "" : c.getNotes());
    }
}
