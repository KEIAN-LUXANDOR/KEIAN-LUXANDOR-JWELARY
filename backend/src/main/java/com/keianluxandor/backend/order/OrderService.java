package com.keianluxandor.backend.order;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.common.LabGrown;
import com.keianluxandor.backend.customer.AddressDto;
import com.keianluxandor.backend.customer.Customer;
import com.keianluxandor.backend.customer.CustomerCartService;
import com.keianluxandor.backend.customer.CustomerRepository;
import com.keianluxandor.backend.product.Product;
import com.keianluxandor.backend.product.ProductImage;
import com.keianluxandor.backend.product.ProductRepository;
import com.keianluxandor.backend.product.ProductVariant;
import com.keianluxandor.backend.settings.ShippingSettingsService;
import com.keianluxandor.backend.settings.StoreSettingsService;

import jakarta.persistence.EntityManager;

/**
 * Places orders and reads them back.
 * Prices come from the database, never from the browser: each item's variant price (INR) is converted to USD with
 * today's exchange rate and rounded to whole dollars, exactly as the website shows it. Stock goes down when the order
 * is placed. Payment is not connected yet: new orders are "Awaiting Payment".
 */
@Service
public class OrderService {

    private final OrderRepository orders;
    private final OrderItemRepository items;
    private final OrderEventRepository events;
    private final ProductRepository products;
    private final CustomerRepository customers;
    private final StoreSettingsService settings;
    private final EntityManager entityManager;
    private final CustomerCartService carts;
    private final ShippingSettingsService shipping;

    public OrderService(OrderRepository orders, OrderItemRepository items, OrderEventRepository events, ProductRepository products,
                        CustomerRepository customers, StoreSettingsService settings, EntityManager entityManager, CustomerCartService carts, ShippingSettingsService shipping) {
        this.orders = orders;
        this.items = items;
        this.events = events;
        this.products = products;
        this.customers = customers;
        this.settings = settings;
        this.entityManager = entityManager;
        this.carts = carts;
        this.shipping = shipping;
    }

    @Transactional
    public OrderResponse place(OrderRequest request, Long customerId) {
        if (!OrderStatuses.PAYMENT_METHODS.contains(request.paymentMethod())) {
            throw bad("Choose a payment method.");
        }
        BigDecimal rate = settings.getExchangeRate().usdToInr();
        if (rate == null || rate.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Prices are being updated. Please try again shortly.");
        }

        AddressDto a = request.shippingAddress();
        a.check();
        String number = "KL-" + ((Number) entityManager.createNativeQuery("SELECT nextval('order_number_seq')").getSingleResult()).longValue();
        CustomerOrder order = new CustomerOrder(number, customerId, request.email().trim().toLowerCase(Locale.ROOT), request.paymentMethod(), rate);
        order.shipTo(a.firstName().trim(), a.lastName().trim(), a.line1().trim(), blank(a.line2()), a.city().trim(), blank(a.state()),
                a.zipOrEmpty(), a.country().trim(), blank(a.phone()));
        orders.saveAndFlush(order);

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderRequest.Item line : request.items()) {
            Product product = products.findById(line.productId())
                    .orElseThrow(() -> bad("A piece in your bag is no longer available. Please remove it and try again."));
            if (!"active".equals(product.getStatus())) {
                throw bad("“" + LabGrown.name(product.getName()) + "” is no longer available. Please remove it from your bag and try again.");
            }
            ProductVariant variant = chooseVariant(product, line);
            BigDecimal unitInr = variant.getSellingPrice();
            if (unitInr == null || unitInr.signum() <= 0) {
                throw bad("“" + LabGrown.name(product.getName()) + "” has no price yet. Please contact us to order it.");
            }
            BigDecimal unitUsd = "USD".equalsIgnoreCase(variant.getCurrency())
                    ? unitInr.setScale(0, RoundingMode.HALF_UP)
                    : unitInr.divide(rate, 0, RoundingMode.HALF_UP);
            takeStock(variant, line.qty());
            OrderItem item = new OrderItem(order.getId(), product.getId(), variant.getId(), product.getSku(), nameFor(product, variant),
                    metalLabel(variant), blank(line.size()) != null ? line.size().trim() : variant.getSize(), mainImage(product, variant),
                    line.qty(), unitUsd, unitInr);
            items.save(item);
            subtotal = subtotal.add(item.getLineTotal());
        }
        order.setTotals(subtotal, shipping.get().chargeFor(a.country(), subtotal));
        orders.save(order);
        events.save(new OrderEvent(order.getId(), OrderStatuses.AWAITING_PAYMENT, "Order placed"));
        if (customerId != null) {
            carts.clear(customerId); // the saved bag is now this order
        }
        return toResponses(List.of(order)).get(0);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> forCustomer(Long customerId) {
        return toResponses(orders.findByCustomerIdOrderByCreatedAtDesc(customerId));
    }

    @Transactional(readOnly = true)
    public OrderResponse forCustomer(Long customerId, String orderNumber) {
        CustomerOrder order = orders.findByOrderNumberAndCustomerId(orderNumber, customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found."));
        return toResponses(List.of(order)).get(0);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> all() {
        return toResponses(orders.findAllByOrderByCreatedAtDesc());
    }

    @Transactional(readOnly = true)
    public OrderResponse get(Long id) {
        return toResponses(List.of(find(id))).get(0);
    }

    /** Admin → Orders: change status / payment status / tracking / notes, and record the change in the history. */
    @Transactional
    public OrderResponse updateByAdmin(Long id, String status, String paymentStatus, String trackingNumber, String notes, String note) {
        CustomerOrder order = find(id);
        if (status != null && !OrderStatuses.ORDER.contains(status)) throw bad("Unknown order status: " + status);
        if (paymentStatus != null && !OrderStatuses.PAYMENT.contains(paymentStatus)) throw bad("Unknown payment status: " + paymentStatus);
        boolean statusChanged = status != null && !status.equals(order.getStatus());
        order.updateByAdmin(status, paymentStatus, trackingNumber, notes);
        orders.save(order);
        if (statusChanged || (note != null && !note.isBlank())) {
            events.save(new OrderEvent(order.getId(), order.getStatus(),
                    note == null || note.isBlank() ? "Marked as " + order.getStatus() : note.trim()));
        }
        return toResponses(List.of(order)).get(0);
    }

    // ── helpers ──

    /** The variant the customer picked (the website shows its price by the same rule: optionFor in lib/catalog/product.ts): same metal label as the website shows, and the same size when the variant has sizes. */
    private ProductVariant chooseVariant(Product product, OrderRequest.Item line) {
        List<ProductVariant> active = product.getVariants().stream().filter(v -> !Boolean.FALSE.equals(v.getActive())).toList();
        String metal = blank(line.metal());
        List<ProductVariant> sameMetal = metal == null ? active
                : active.stream().filter(v -> metalLabel(v).equalsIgnoreCase(metal)).toList();
        if (sameMetal.isEmpty()) {
            throw bad("“" + LabGrown.name(product.getName()) + "”" + (metal == null ? "" : " in " + metal) + " is no longer available. Please remove it from your bag and try again.");
        }
        String size = blank(line.size());
        if (size != null) {
            for (ProductVariant v : sameMetal) {
                if (size.equalsIgnoreCase(v.getSize())) return v;
            }
        }
        return sameMetal.stream()
                .filter(v -> v.getSize() == null || v.getSize().isBlank())
                .findFirst()
                .orElse(sameMetal.get(0));
    }

    /**
     * Pieces are made to order (22 Dec 2026): an order is never refused because of stock.
     * Stock in Admin → Inventory is only for the team's own tracking: it goes down by the quantity
     * ordered, in one step, and never below 0.
     */
    private void takeStock(ProductVariant variant, int qty) {
        entityManager.createNativeQuery("UPDATE product_variants SET stock = GREATEST(stock - :qty, 0) WHERE id = :id")
                .setParameter("qty", qty)
                .setParameter("id", variant.getId())
                .executeUpdate();
    }

    /** The name with the metal that was bought: "18K Yellow Gold … Ring" in 9K → "9K Yellow Gold … Ring" (nameFor on the website). */
    private static String nameFor(Product product, ProductVariant bought) {
        String name = LabGrown.name(product.getName());
        return product.getVariants().stream().map(OrderService::metalLabel).filter(name::contains).findFirst()
                .map(metal -> name.replaceFirst(java.util.regex.Pattern.quote(metal), java.util.regex.Matcher.quoteReplacement(metalLabel(bought))))
                .orElse(name);
    }

    /** Same label as the website: "18K Yellow Gold", or "14K Two-Tone Gold" for yellow + white. */
    static String metalLabel(ProductVariant v) {
        String metal = "Yellow-White".equals(v.getMetalColour()) ? "Two-Tone Gold" : v.getMetalType().getName();
        return v.getPurity() == null ? metal : v.getPurity().getName() + " " + metal;
    }

    /** A photo in the ordered color when there is one, else the main photo. */
    private String mainImage(Product product, ProductVariant variant) {
        List<ProductImage> images = entityManager
                .createQuery("SELECT i FROM ProductImage i WHERE i.product.id = :id ORDER BY i.displayOrder", ProductImage.class)
                .setParameter("id", product.getId())
                .getResultList();
        return images.stream()
                .filter(i -> "IMAGE".equals(i.getMediaType()))
                .sorted(Comparator.comparing((ProductImage i) -> !sameColor(i.getVariant(), variant))
                        .thenComparing(i -> !Boolean.TRUE.equals(i.getPrimary())))
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse(null);
    }

    private static boolean sameColor(ProductVariant a, ProductVariant b) {
        return a != null && a.getMetalType() != null && b.getMetalType() != null
                && a.getMetalType().getId().equals(b.getMetalType().getId());
    }

    private CustomerOrder find(Long id) {
        return orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found. ID: " + id));
    }

    private List<OrderResponse> toResponses(List<CustomerOrder> list) {
        if (list.isEmpty()) return List.of();
        List<Long> ids = list.stream().map(CustomerOrder::getId).toList();
        Map<Long, List<OrderItem>> itemsByOrder = items.findByOrderIdInOrderByIdAsc(ids).stream().collect(Collectors.groupingBy(OrderItem::getOrderId));
        Map<Long, List<OrderEvent>> eventsByOrder = events.findByOrderIdInOrderByCreatedAtAscIdAsc(ids).stream().collect(Collectors.groupingBy(OrderEvent::getOrderId));
        List<Long> customerIds = list.stream().map(CustomerOrder::getCustomerId).filter(java.util.Objects::nonNull).distinct().toList();
        Map<Long, Customer> customerById = customers.findAllById(customerIds).stream().collect(Collectors.toMap(Customer::getId, c -> c));

        List<OrderResponse> out = new ArrayList<>();
        for (CustomerOrder o : list) {
            Customer c = o.getCustomerId() == null ? null : customerById.get(o.getCustomerId());
            String customerName = c != null ? c.getFirstName() + " " + c.getLastName() : o.getShipFirstName() + " " + o.getShipLastName();
            out.add(new OrderResponse(
                    o.getOrderNumber(), o.getId(), o.getCreatedAt(), o.getStatus(), o.getPaymentStatus(), o.getPaymentMethod(), o.getEmail(),
                    o.getCustomerId() == null ? null : String.valueOf(o.getCustomerId()), customerName, o.getCurrency(),
                    itemsByOrder.getOrDefault(o.getId(), List.of()).stream().map(i -> new OrderResponse.Item(
                            i.getProductId() == null ? null : String.valueOf(i.getProductId()),
                            i.getVariantId() == null ? null : String.valueOf(i.getVariantId()),
                            i.getSku(), i.getProductName(), i.getMetal(), i.getSize(), i.getImageUrl(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal())).toList(),
                    new AddressDto(null, o.getShipFirstName(), o.getShipLastName(), o.getShipLine1(), nz(o.getShipLine2()), o.getShipCity(), nz(o.getShipState()),
                            o.getShipZip(), o.getShipCountry(), nz(o.getShipPhone()), false),
                    o.getSubtotal(), o.getShipping(), o.getTotal(), nz(o.getTrackingNumber()), nz(o.getNotes()),
                    eventsByOrder.getOrDefault(o.getId(), List.of()).stream().map(e -> new OrderResponse.Event(e.getStatus(), e.getCreatedAt(), nz(e.getNote()))).toList()));
        }
        return out;
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static String blank(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
