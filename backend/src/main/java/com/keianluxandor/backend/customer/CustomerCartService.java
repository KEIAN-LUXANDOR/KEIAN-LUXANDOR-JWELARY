package com.keianluxandor.backend.customer;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/** The signed-in customer's shopping bag (table customer_cart_items, V014). */
@Service
public class CustomerCartService {

    /** Same limits as an order (OrderRequest). */
    static final int MAX_QTY = 20;
    static final int MAX_LINES = 50;

    private record Key(Long productId, String metal, String size) {
    }

    @PersistenceContext
    private EntityManager em;

    /** The saved bag, without products that are no longer on the website. */
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<CartLine> get(Long customerId) {
        List<Object[]> rows = em.createNativeQuery("SELECT c.product_id, c.metal, c.size, c.qty FROM customer_cart_items c "
                + "JOIN products p ON p.id = c.product_id WHERE c.customer_id = :id AND p.status = 'active' ORDER BY c.position, c.id")
                .setParameter("id", customerId).getResultList();
        return rows.stream().map(r -> new CartLine(((Number) r[0]).longValue(), emptyToNull((String) r[1]), emptyToNull((String) r[2]),
                ((Number) r[3]).intValue())).toList();
    }

    /** Replaces the saved bag with this one. */
    @Transactional
    public List<CartLine> replace(Long customerId, List<CartLine> lines) {
        lock(customerId);
        write(customerId, combine(lines));
        return get(customerId);
    }

    /**
     * At sign-in: adds the bag filled before signing in to the saved one. The same piece in both keeps the
     * larger quantity (not the sum), so signing in twice never doubles the bag.
     */
    @Transactional
    public List<CartLine> merge(Long customerId, List<CartLine> guest) {
        lock(customerId);
        Map<Key, Integer> bag = combine(get(customerId));
        combine(guest).forEach((key, qty) -> {
            // A full bag keeps what it has; sign-in must never fail because of it.
            if (bag.containsKey(key) || bag.size() < MAX_LINES) {
                bag.merge(key, qty, Math::max);
            }
        });
        write(customerId, bag);
        return get(customerId);
    }

    /** After an order the bag is empty. */
    @Transactional
    public void clear(Long customerId) {
        em.createNativeQuery("DELETE FROM customer_cart_items WHERE customer_id = :id").setParameter("id", customerId).executeUpdate();
    }

    // ---------- helpers ----------

    /** One change at a time per customer, so two devices can't mix their lines. */
    private void lock(Long customerId) {
        em.createNativeQuery("SELECT id FROM customers WHERE id = :id FOR UPDATE").setParameter("id", customerId).getSingleResult();
    }

    private Map<Key, Integer> combine(List<CartLine> lines) {
        if (lines != null && lines.size() > MAX_LINES) {
            throw tooMany();
        }
        Map<Key, Integer> bag = new LinkedHashMap<>();
        if (lines != null) {
            for (CartLine line : lines) {
                if (line != null && line.productId() != null && line.qty() > 0) {
                    bag.merge(new Key(line.productId(), trim(line.metal()), trim(line.size())), Math.min(line.qty(), MAX_QTY),
                            (a, b) -> Math.min(a + b, MAX_QTY));
                }
            }
        }
        return bag;
    }

    private void write(Long customerId, Map<Key, Integer> bag) {
        if (bag.size() > MAX_LINES) {
            throw tooMany();
        }
        clear(customerId);
        int position = 0;
        for (Map.Entry<Key, Integer> line : bag.entrySet()) {
            // From "products", so a product that was deleted or hidden meanwhile is simply left out.
            em.createNativeQuery("INSERT INTO customer_cart_items (customer_id, product_id, metal, size, qty, position) "
                    + "SELECT :customer, p.id, :metal, :size, :qty, :position FROM products p WHERE p.id = :product AND p.status = 'active'")
                    .setParameter("customer", customerId).setParameter("product", line.getKey().productId())
                    .setParameter("metal", line.getKey().metal()).setParameter("size", line.getKey().size())
                    .setParameter("qty", line.getValue()).setParameter("position", position++)
                    .executeUpdate();
        }
    }

    private static ResponseStatusException tooMany() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "The bag can hold at most " + MAX_LINES + " different pieces.");
    }

    private static String trim(String value) {
        return value == null ? "" : value.trim();
    }

    private static String emptyToNull(String value) {
        return value == null || value.isEmpty() ? null : value;
    }
}
