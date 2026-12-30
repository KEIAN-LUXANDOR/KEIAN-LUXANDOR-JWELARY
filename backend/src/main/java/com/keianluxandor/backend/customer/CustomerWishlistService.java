package com.keianluxandor.backend.customer;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/** The signed-in customer's wishlist: product ids in the order they were saved (table customer_wishlist_items, V015). */
@Service
public class CustomerWishlistService {

    static final int MAX_ITEMS = 200;

    @PersistenceContext
    private EntityManager em;

    /** The saved pieces that are still on the website. */
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<Long> get(Long customerId) {
        List<Number> rows = em.createNativeQuery("SELECT w.product_id FROM customer_wishlist_items w JOIN products p ON p.id = w.product_id "
                + "WHERE w.customer_id = :id AND p.status = 'active' ORDER BY w.position, w.product_id")
                .setParameter("id", customerId).getResultList();
        return rows.stream().map(Number::longValue).toList();
    }

    /** Replaces the saved wishlist with this one. */
    @Transactional
    public List<Long> replace(Long customerId, List<Long> productIds) {
        if (productIds != null && productIds.size() > MAX_ITEMS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The wishlist can hold at most " + MAX_ITEMS + " pieces.");
        }
        lock(customerId);
        write(customerId, productIds == null ? Set.of() : new LinkedHashSet<>(productIds));
        return get(customerId);
    }

    /** At sign-in: adds the hearts given before signing in to the saved ones. A full wishlist keeps what it has. */
    @Transactional
    public List<Long> merge(Long customerId, List<Long> productIds) {
        lock(customerId);
        Set<Long> all = new LinkedHashSet<>(get(customerId));
        if (productIds != null) {
            productIds.stream().filter(id -> all.size() < MAX_ITEMS).forEach(all::add);
        }
        write(customerId, all);
        return get(customerId);
    }

    /** One change at a time per customer, so two devices can't mix their lists. */
    private void lock(Long customerId) {
        em.createNativeQuery("SELECT id FROM customers WHERE id = :id FOR UPDATE").setParameter("id", customerId).getSingleResult();
    }

    private void write(Long customerId, Set<Long> productIds) {
        em.createNativeQuery("DELETE FROM customer_wishlist_items WHERE customer_id = :id").setParameter("id", customerId).executeUpdate();
        int position = 0;
        for (Long productId : productIds) {
            if (productId == null) {
                continue;
            }
            // From "products", so a product that was deleted or hidden meanwhile is simply left out.
            em.createNativeQuery("INSERT INTO customer_wishlist_items (customer_id, product_id, position) "
                    + "SELECT :customer, p.id, :position FROM products p WHERE p.id = :product AND p.status = 'active'")
                    .setParameter("customer", customerId).setParameter("product", productId).setParameter("position", position++)
                    .executeUpdate();
        }
    }
}
