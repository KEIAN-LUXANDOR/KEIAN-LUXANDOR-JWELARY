package com.keianluxandor.backend.admin.category;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.category.Category;
import com.keianluxandor.backend.category.CategoryRepository;

import jakarta.persistence.EntityManager;

/** Add, edit, hide and delete categories. A category used by products can't be deleted (hide it instead). */
@Service
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;
    private final EntityManager entityManager;

    public AdminCategoryService(CategoryRepository categoryRepository, EntityManager entityManager) {
        this.categoryRepository = categoryRepository;
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public List<AdminCategoryResponse> list() {
        Map<Long, Long> counts = productCounts();
        return categoryRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(c -> toResponse(c, counts.getOrDefault(c.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminCategoryResponse get(Long id) {
        Category category = find(id);
        return toResponse(category, productCounts().getOrDefault(id, 0L));
    }

    @Transactional
    public AdminCategoryResponse create(AdminCategoryRequest request) {
        Category category = new Category(request.name().trim(), cleanSlug(request.slug()), blankToNull(request.description()), request.active());
        categoryRepository.saveAndFlush(category);
        return toResponse(category, 0L);
    }

    @Transactional
    public AdminCategoryResponse update(Long id, AdminCategoryRequest request) {
        Category category = find(id);
        category.update(request.name().trim(), cleanSlug(request.slug()), blankToNull(request.description()), request.active());
        categoryRepository.saveAndFlush(category);
        return toResponse(category, productCounts().getOrDefault(id, 0L));
    }

    @Transactional
    public void delete(Long id) {
        Category category = find(id);
        long used = productCounts().getOrDefault(id, 0L);
        if (used > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    used + " products are in \"" + category.getName() + "\". Move them to another category first, or hide the category.");
        }
        categoryRepository.delete(category);
    }

    private Category find(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found. ID: " + id));
    }

    private Map<Long, Long> productCounts() {
        Map<Long, Long> counts = new HashMap<>();
        List<?> rows = entityManager.createNativeQuery("SELECT category_id, COUNT(*) FROM products GROUP BY category_id").getResultList();
        for (Object row : rows) {
            Object[] cols = (Object[]) row;
            counts.put(((Number) cols[0]).longValue(), ((Number) cols[1]).longValue());
        }
        return counts;
    }

    private static AdminCategoryResponse toResponse(Category c, long productCount) {
        return new AdminCategoryResponse(c.getId(), c.getName(), c.getSlug(), c.getDescription(), !Boolean.FALSE.equals(c.getActive()), productCount);
    }

    private static String cleanSlug(String slug) {
        String s = slug.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (s.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a web address using letters and numbers.");
        }
        return s;
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
