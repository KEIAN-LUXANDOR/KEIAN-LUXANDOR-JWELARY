package com.keianluxandor.backend.admin.order;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.order.OrderResponse;
import com.keianluxandor.backend.order.OrderService;

/**
 * Admin → Orders (admin token only).
 * GET /api/admin/orders · GET /api/admin/orders/{id}
 * PUT /api/admin/orders/{id} { status?, paymentStatus?, trackingNumber?, notes?, note? } — null fields stay as they are;
 * a status change (or a note) is added to the order's history.
 */
@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    public record UpdateRequest(String status, String paymentStatus, String trackingNumber, String notes, String note) {
    }

    private final OrderService orders;

    public AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    public List<OrderResponse> list() {
        return orders.all();
    }

    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable Long id) {
        return orders.get(id);
    }

    @PutMapping("/{id}")
    public OrderResponse update(@PathVariable Long id, @RequestBody UpdateRequest request) {
        return orders.updateByAdmin(id, request.status(), request.paymentStatus(), request.trackingNumber(), request.notes(), request.note());
    }
}
