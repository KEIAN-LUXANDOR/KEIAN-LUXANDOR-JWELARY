package com.keianluxandor.backend.admin.reference;

import java.util.Comparator;
import java.util.List;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.category.CategoryRepository;
import com.keianluxandor.backend.metal.PurityRepository;

/**
 * GET /api/admin/reference — the choices for the product form:
 * all categories and every metal + purity pair (e.g. Yellow Gold 18K) with their database IDs.
 */
@RestController
public class AdminReferenceController {

    public record CategoryOption(Long id, String name, String slug, boolean active) {
    }

    public record MetalOption(Long metalTypeId, String metalTypeName, Long purityId, String purityName, boolean active) {
    }

    public record ReferenceResponse(List<CategoryOption> categories, List<MetalOption> metals) {
    }

    private final CategoryRepository categoryRepository;
    private final PurityRepository purityRepository;

    public AdminReferenceController(CategoryRepository categoryRepository, PurityRepository purityRepository) {
        this.categoryRepository = categoryRepository;
        this.purityRepository = purityRepository;
    }

    @GetMapping("/api/admin/reference")
    @Transactional(readOnly = true)
    public ReferenceResponse reference() {
        List<CategoryOption> categories = categoryRepository.findAll().stream()
                .map(c -> new CategoryOption(c.getId(), c.getName(), c.getSlug(), !Boolean.FALSE.equals(c.getActive())))
                .sorted(Comparator.comparing(CategoryOption::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
        List<MetalOption> metals = purityRepository.findAll().stream()
                .map(p -> new MetalOption(p.getMetalType().getId(), p.getMetalType().getName(), p.getId(), p.getName(),
                        !Boolean.FALSE.equals(p.getActive()) && !Boolean.FALSE.equals(p.getMetalType().getActive())))
                .sorted(Comparator.comparing(MetalOption::metalTypeName).thenComparing(MetalOption::purityName))
                .toList();
        return new ReferenceResponse(categories, metals);
    }
}
