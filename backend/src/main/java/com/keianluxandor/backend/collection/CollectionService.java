package com.keianluxandor.backend.collection;

import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.common.SafeLinks;
import com.keianluxandor.backend.product.ProductSlugs;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/**
 * Collections (Admin -> Collections, website /collections/{slug}).
 * A product is in a collection when it carries the collection's slug as a tag (product_tags).
 */
@Service
@Transactional(readOnly = true)
public class CollectionService {

    private static final int MAX_PRODUCTS = 500;

    private final CollectionRepository repository;

    @PersistenceContext
    private EntityManager em;

    public CollectionService(CollectionRepository repository) {
        this.repository = repository;
    }

    // ---------- website ----------

    public List<CollectionResponse> active() {
        Map<String, Long> counts = activeProductCounts();
        return repository.findByActiveTrueOrderByPositionAscNameAsc().stream()
                .map(c -> CollectionResponse.of(c, counts.getOrDefault(c.getSlug(), 0L)))
                .toList();
    }

    public Optional<CollectionResponse> activeBySlug(String slug) {
        return repository.findBySlug(slug == null ? "" : slug.trim().toLowerCase())
                .filter(ShopCollection::getActive)
                .map(c -> CollectionResponse.of(c, activeProductCounts().getOrDefault(c.getSlug(), 0L)));
    }

    // ---------- admin ----------

    public List<CollectionResponse> all() {
        Map<String, Long> counts = activeProductCounts();
        return repository.findAllByOrderByPositionAscNameAsc().stream()
                .map(c -> CollectionResponse.of(c, counts.getOrDefault(c.getSlug(), 0L)))
                .toList();
    }

    public CollectionResponse get(Long id) {
        ShopCollection c = find(id);
        return CollectionResponse.of(c, activeProductCounts().getOrDefault(c.getSlug(), 0L));
    }

    @Transactional
    public CollectionResponse create(CollectionRequest request) {
        String slug = slugFor(request);
        checkImage(request.imageUrl());
        if (repository.existsBySlug(slug)) {
            throw conflict("A collection with the web address \"" + slug + "\" already exists.");
        }
        ShopCollection c = repository.save(new ShopCollection(slug, request));
        return CollectionResponse.of(c, 0);
    }

    /** Changing the web address moves its products and menu links to the new address too. */
    @Transactional
    public CollectionResponse update(Long id, CollectionRequest request) {
        ShopCollection c = find(id);
        String oldSlug = c.getSlug();
        String slug = request.slug() == null || request.slug().isBlank() ? oldSlug : slugFor(request);
        checkImage(request.imageUrl());
        if (!slug.equals(oldSlug)) {
            if (repository.existsBySlug(slug)) {
                throw conflict("A collection with the web address \"" + slug + "\" already exists.");
            }
            // Products: drop the old tag where the new one is already there, then rename the rest.
            em.createNativeQuery("DELETE FROM product_tags t WHERE t.tag = :old AND EXISTS "
                    + "(SELECT 1 FROM product_tags n WHERE n.product_id = t.product_id AND n.tag = :new)")
                    .setParameter("old", oldSlug).setParameter("new", slug).executeUpdate();
            em.createNativeQuery("UPDATE product_tags SET tag = :new WHERE tag = :old")
                    .setParameter("old", oldSlug).setParameter("new", slug).executeUpdate();
            // Menu links to the collection (slugs only contain a-z, 0-9 and dashes, so this text swap is exact).
            em.createNativeQuery("UPDATE site_menus SET items = replace(items::text, :oldLink, :newLink)::jsonb, updated_at = now()")
                    .setParameter("oldLink", "\"/collections/" + oldSlug + "\"")
                    .setParameter("newLink", "\"/collections/" + slug + "\"")
                    .executeUpdate();
        }
        c.update(slug, request);
        repository.save(c);
        return CollectionResponse.of(c, activeProductCounts().getOrDefault(slug, 0L));
    }

    /** Removes the collection and its tag from products. Menu links to it then open an empty page. */
    @Transactional
    public void delete(Long id) {
        ShopCollection c = find(id);
        em.createNativeQuery("DELETE FROM product_tags WHERE tag = :slug").setParameter("slug", c.getSlug()).executeUpdate();
        repository.delete(c);
    }

    /** Ids of the products in the collection (any status), newest first. */
    @SuppressWarnings("unchecked")
    public List<Long> productIds(Long id) {
        ShopCollection c = find(id);
        List<Number> rows = em.createNativeQuery("SELECT product_id FROM product_tags WHERE tag = :slug ORDER BY product_id DESC")
                .setParameter("slug", c.getSlug()).getResultList();
        return rows.stream().map(Number::longValue).toList();
    }

    /** Sets exactly which products are in the collection. */
    @Transactional
    @SuppressWarnings("unchecked")
    public List<Long> setProducts(Long id, List<Long> productIds) {
        ShopCollection c = find(id);
        Set<Long> wanted = new LinkedHashSet<>(productIds == null ? List.of() : productIds);
        wanted.remove(null);
        if (wanted.size() > MAX_PRODUCTS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A collection can hold at most " + MAX_PRODUCTS + " products.");
        }
        if (!wanted.isEmpty()) {
            List<Number> found = em.createNativeQuery("SELECT id FROM products WHERE id IN (:ids)").setParameter("ids", wanted).getResultList();
            if (found.size() != wanted.size()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Some of the chosen products no longer exist. Reload and try again.");
            }
        }
        if (wanted.isEmpty()) {
            em.createNativeQuery("DELETE FROM product_tags WHERE tag = :slug").setParameter("slug", c.getSlug()).executeUpdate();
        } else {
            em.createNativeQuery("DELETE FROM product_tags WHERE tag = :slug AND product_id NOT IN (:ids)")
                    .setParameter("slug", c.getSlug()).setParameter("ids", wanted).executeUpdate();
            em.createNativeQuery("INSERT INTO product_tags (product_id, tag) SELECT p.id, :slug FROM products p "
                    + "WHERE p.id IN (:ids) ON CONFLICT DO NOTHING")
                    .setParameter("slug", c.getSlug()).setParameter("ids", wanted).executeUpdate();
        }
        return productIds(id);
    }

    // ---------- helpers ----------

    @SuppressWarnings("unchecked")
    private Map<String, Long> activeProductCounts() {
        List<Object[]> rows = em.createNativeQuery("SELECT t.tag, count(*) FROM product_tags t JOIN products p ON p.id = t.product_id "
                + "WHERE p.status = 'active' GROUP BY t.tag").getResultList();
        Map<String, Long> counts = new HashMap<>();
        rows.forEach(r -> counts.put((String) r[0], ((Number) r[1]).longValue()));
        return counts;
    }

    /** The web address from the form (or the name), checked: letters, numbers and dashes; not a category's address. */
    private String slugFor(CollectionRequest request) {
        String raw = request.slug() == null || request.slug().isBlank() ? request.name() : request.slug();
        String slug = ProductSlugs.normalize(raw);
        if (slug.length() > 60) {
            slug = slug.substring(0, 60).replaceAll("-+$", "");
        }
        if (slug.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The web address can only use letters, numbers and dashes.");
        }
        Number categories = (Number) em.createNativeQuery("SELECT count(*) FROM categories WHERE lower(slug) = :slug")
                .setParameter("slug", slug).getSingleResult();
        if (categories.longValue() > 0) {
            throw conflict("\"" + slug + "\" is already a category's web address. Choose another name or address.");
        }
        return slug;
    }

    private void checkImage(String imageUrl) {
        if (imageUrl != null && !imageUrl.isBlank() && !SafeLinks.isSafe(imageUrl)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The picture address must start with / or https://");
        }
    }

    private ShopCollection find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Collection not found. ID: " + id));
    }

    private static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
