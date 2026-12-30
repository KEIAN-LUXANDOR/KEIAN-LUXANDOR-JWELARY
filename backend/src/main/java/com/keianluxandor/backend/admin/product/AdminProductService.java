
package com.keianluxandor.backend.admin.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.category.Category;
import com.keianluxandor.backend.category.CategoryRepository;
import com.keianluxandor.backend.metal.MetalType;
import com.keianluxandor.backend.metal.MetalTypeRepository;
import com.keianluxandor.backend.metal.Purity;
import com.keianluxandor.backend.metal.PurityRepository;
import com.keianluxandor.backend.product.Product;
import com.keianluxandor.backend.product.ProductImage;
import com.keianluxandor.backend.product.ProductImageRepository;
import com.keianluxandor.backend.product.ProductRepository;
import com.keianluxandor.backend.product.ProductSeo;
import com.keianluxandor.backend.product.ProductSeoRepository;
import com.keianluxandor.backend.product.ProductSlugs;
import com.keianluxandor.backend.product.ProductVariant;
import com.keianluxandor.backend.product.ProductVariantRepository;
import com.keianluxandor.backend.settings.JewelleryPriceCalculator;

@Service
public class AdminProductService {

    private static final String PRICE_MODE_CALCULATED = "CALCULATED";
    private static final String PRICE_MODE_MANUAL = "MANUAL";

    private static final BigDecimal ZERO = BigDecimal.ZERO;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final MetalTypeRepository metalTypeRepository;
    private final PurityRepository purityRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductImageRepository imageRepository;
    private final ProductSeoRepository seoRepository;
    private final JewelleryPriceCalculator priceCalculator;

    @PersistenceContext
    private EntityManager entityManager;

    public AdminProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            MetalTypeRepository metalTypeRepository,
            PurityRepository purityRepository,
            ProductVariantRepository variantRepository,
            ProductImageRepository imageRepository,
            ProductSeoRepository seoRepository,
            JewelleryPriceCalculator priceCalculator) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.metalTypeRepository = metalTypeRepository;
        this.purityRepository = purityRepository;
        this.variantRepository = variantRepository;
        this.imageRepository = imageRepository;
        this.seoRepository = seoRepository;
        this.priceCalculator = priceCalculator;
    }

    // GET ALL PRODUCTS

    @Transactional(readOnly = true)
    public List<AdminProductResponse> getAllProducts() {

        return productRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET PRODUCT BY ID

    @Transactional(readOnly = true)
    public AdminProductResponse getProduct(Long id) {

        Product product = getProductOrThrow(id);

        return toResponse(product);
    }

    // CREATE PRODUCT

    @Transactional
    public AdminProductResponse createProduct(AdminProductRequest request) {

        validateProductRequest(request);

        String sku = request.sku().trim();

        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw badRequest("Product SKU already exists: " + sku);
        }

        Category category = getCategory(request.categoryId());

        if (request.variants() == null || request.variants().isEmpty()) {
            throw badRequest("At least one product variant is required.");
        }

        Product product = Product.create();

        product.updateDetails(
                category,
                sku,
                request.name().trim(),
                request.shortDescription(),
                request.description(),
                request.productType(),
                request.badge()
        );

        product.setStatus(normalizeStatus(request.status(), "active"));

        if (request.tags() != null) {
            product.setTags(normalizeTags(request.tags()));
        }

        product = productRepository.save(product);

        saveVariants(product, request.variants());
        saveImages(product, request.images());
        saveSeo(product, request.seo());

        return toResponse(product);
    }

    // UPDATE PRODUCT

    @Transactional
    public AdminProductResponse updateProduct(
            Long id,
            AdminProductRequest request) {

        validateProductRequest(request);

        Product product = getProductOrThrow(id);

        String sku = request.sku().trim();

        if (!sku.equalsIgnoreCase(product.getSku())
                && productRepository.existsBySkuIgnoreCase(sku)) {
            throw badRequest("Product SKU already exists: " + sku);
        }

        Category category = getCategory(request.categoryId());

        product.updateDetails(
                category,
                sku,
                request.name().trim(),
                request.shortDescription(),
                request.description(),
                request.productType(),
                request.badge()
        );

        if (request.status() != null) {
            product.setStatus(normalizeStatus(request.status(), null));
        }

        if (request.tags() != null) {
            product.setTags(normalizeTags(request.tags()));
        }

        if (request.variants() != null && !request.variants().isEmpty()) {
            saveVariants(product, request.variants());
        }

        if (request.images() != null) {
            saveImages(product, request.images());
        }

        if (request.seo() != null) {
            saveSeo(product, request.seo());
        }

        productRepository.save(product);

        return toResponse(product);
    }

    // ARCHIVE PRODUCT

    @Transactional
    public AdminProductResponse archiveProduct(Long id) {

        Product product = getProductOrThrow(id);

        product.setStatus("archived");

        productRepository.save(product);

        return toResponse(product);
    }

    // RESTORE ARCHIVED PRODUCT

    @Transactional
    public AdminProductResponse restoreProduct(Long id) {

        Product product = getProductOrThrow(id);

        if (!"archived".equalsIgnoreCase(product.getStatus())) {
            throw badRequest("Only archived products can be restored.");
        }

        product.setStatus("active");

        productRepository.save(product);

        return toResponse(product);
    }

    // DELETE INDIVIDUAL PRODUCT IMAGE OR VIDEO

    @Transactional
    public void deleteProductMedia(Long productId, Long mediaId) {

        getProductOrThrow(productId);

        ProductImage image = imageRepository
                .findByIdAndProduct_Id(mediaId, productId)
                .orElseThrow(() -> notFound(
                        "Media not found for product. Product ID: "
                                + productId + ", Media ID: " + mediaId
                ));

        imageRepository.delete(image);
    }

    // PERMANENTLY DELETE PRODUCT

    @Transactional
    public void permanentlyDeleteProduct(Long id) {

        getProductOrThrow(id);

        entityManager.flush();

        entityManager.createNativeQuery(
                "DELETE FROM product_images WHERE product_id = :productId")
                .setParameter("productId", id)
                .executeUpdate();

        entityManager.createNativeQuery(
                "DELETE FROM product_seo WHERE product_id = :productId")
                .setParameter("productId", id)
                .executeUpdate();

        entityManager.createNativeQuery(
                "DELETE FROM product_tags WHERE product_id = :productId")
                .setParameter("productId", id)
                .executeUpdate();

        entityManager.createNativeQuery(
                "DELETE FROM product_variants WHERE product_id = :productId")
                .setParameter("productId", id)
                .executeUpdate();

        entityManager.createNativeQuery(
                "DELETE FROM products WHERE id = :productId")
                .setParameter("productId", id)
                .executeUpdate();
    }

    // SAVE VARIANTS

    private void saveVariants(
            Product product,
            List<AdminProductRequest.VariantRequest> requests) {

        Map<Long, ProductVariant> existingVariants = new HashMap<>();

        for (ProductVariant variant : product.getVariants()) {
            existingVariants.put(variant.getId(), variant);
        }

        Set<Long> processedIds = new HashSet<>();

        for (AdminProductRequest.VariantRequest request : requests) {

            if (request == null) {
                throw badRequest("Variant information cannot be empty.");
            }

            ProductVariant variant;
            boolean newVariant = request.id() == null;

            if (!newVariant) {

                if (!processedIds.add(request.id())) {
                    throw badRequest("Duplicate variant ID: " + request.id());
                }

                variant = existingVariants.get(request.id());

                if (variant == null) {
                    throw badRequest(
                            "Variant does not belong to this product: "
                                    + request.id()
                    );
                }

            } else {

                variant = ProductVariant.create();
                product.addVariant(variant);
            }

            if (request.metalTypeId() == null) {
                throw badRequest("Variant metal type is required.");
            }

            MetalType metalType = metalTypeRepository
                    .findById(request.metalTypeId())
                    .orElseThrow(() -> notFound(
                            "Metal type not found: " + request.metalTypeId()
                    ));

            Purity purity = null;

            if (request.purityId() != null) {

                purity = purityRepository
                        .findById(request.purityId())
                        .orElseThrow(() -> notFound(
                                "Purity not found: " + request.purityId()
                        ));

                if (purity.getMetalType() == null
                        || !purity.getMetalType().getId()
                                .equals(metalType.getId())) {
                    throw badRequest(
                            "Selected purity does not belong to the selected metal type."
                    );
                }
            }

            // Determine pricing mode.

            String pricingMode;

            if (request.priceCalculationMode() == null
                    || request.priceCalculationMode().isBlank()) {

                pricingMode = newVariant
                        ? PRICE_MODE_CALCULATED
                        : normalizePricingMode(
                                variant.getPriceCalculationMode()
                        );

            } else {
                pricingMode = normalizePricingMode(
                        request.priceCalculationMode()
                );
            }

            // Metal weight must be greater than zero when provided.

            if (request.metalWeight() != null
                    && request.metalWeight().signum() <= 0) {
                throw badRequest(
                        "Metal weight must be greater than zero."
                );
            }

            // Diamond weight can be zero for products without diamonds.

            if (request.diamondWeight() != null
                    && request.diamondWeight().signum() < 0) {
                throw badRequest(
                        "Diamond weight cannot be negative."
                );
            }

            // Diamond pieces cannot be negative.

            if (request.diamondPieces() != null
                    && request.diamondPieces() < 0) {
                throw badRequest(
                        "Diamond pieces cannot be negative."
                );
            }

            // Making charge cannot be negative.

            if (request.makingCharge() != null
                    && request.makingCharge().signum() < 0) {
                throw badRequest(
                        "Making charge cannot be negative."
                );
            }

            // Manual pricing requires an entered selling price.

            if (PRICE_MODE_MANUAL.equals(pricingMode)) {

                if (request.sellingPrice() == null
                        || request.sellingPrice().signum() < 0) {
                    throw badRequest(
                            "Selling price is required and cannot be negative for manual pricing."
                    );
                }
            }

            int stock = request.stock() != null ? request.stock() : 0;

            int threshold = request.lowStockThreshold() != null
                    ? request.lowStockThreshold() : 2;

            if (stock < 0 || threshold < 0) {
                throw badRequest(
                        "Stock and low stock threshold cannot be negative."
                );
            }

            String currency = request.currency() == null
                    ? "INR"
                    : request.currency().trim().toUpperCase(Locale.ROOT);

            if (currency.length() != 3) {
                throw badRequest(
                        "Currency must be a three-letter code, such as INR or USD."
                );
            }

            /*
             * For calculated mode, temporarily pass zero as selling price.
             * The calculator will replace it with the calculated total.
             *
             * Manual mode uses the selling price entered by Admin.
             */

            BigDecimal initialSellingPrice =
                    PRICE_MODE_MANUAL.equals(pricingMode)
                            ? request.sellingPrice()
                            : ZERO;

            variant.updateDetails(
                    metalType,
                    purity,
                    request.metalColour(),
                    request.size(),
                    request.metalWeight(),
                    request.diamondPieces(),
                    request.diamondWeight(),
                    request.makingCharge(),
                    initialSellingPrice,
                    request.compareAtPrice(),
                    stock,
                    threshold,
                    request.diamondShape(),
                    request.diamondColour(),
                    request.diamondClarity(),
                    currency
            );

            if (PRICE_MODE_CALCULATED.equals(pricingMode)) {

                JewelleryPriceCalculator.Calculation calculation;

                try {
                    calculation = priceCalculator.calculate(variant);
                } catch (IllegalArgumentException | IllegalStateException exception) {
                    throw badRequest(exception.getMessage());
                }

                BigDecimal calculatedTotal =
                        calculation.calculatedTotal();

                validateCompareAtPrice(
                        request.compareAtPrice(),
                        calculatedTotal
                );

                variant.updateCalculatedPricing(
                        calculation.baseMetalRatePerGram(),
                        calculation.metalPurityMultiplier(),
                        calculation.metalRatePerGram(),
                        calculation.metalCost(),
                        calculation.diamondRatePerCarat(),
                        calculation.diamondCost(),
                        calculation.makingChargeRatePerGram(),
                        calculation.calculatedMakingCharge(),
                        calculation.calculatedTotal(),
                        Instant.now()
                );

            } else {

                validateCompareAtPrice(
                        request.compareAtPrice(),
                        request.sellingPrice()
                );

                variant.setManualSellingPrice(request.sellingPrice());
            }

            variantRepository.save(variant);
        }
    }

    // VALIDATE COMPARE-AT PRICE

    private void validateCompareAtPrice(
            BigDecimal compareAtPrice,
            BigDecimal sellingPrice) {

        if (compareAtPrice != null
                && compareAtPrice.compareTo(sellingPrice) <= 0) {
            throw badRequest(
                    "Compare-at price must be greater than selling price."
            );
        }
    }

    // NORMALIZE PRICING MODE

    private String normalizePricingMode(String mode) {

        if (mode == null || mode.isBlank()) {
            throw badRequest("Price calculation mode is required.");
        }

        String value = mode.trim().toUpperCase(Locale.ROOT);

        if (!Set.of(
                PRICE_MODE_CALCULATED,
                PRICE_MODE_MANUAL
        ).contains(value)) {
            throw badRequest(
                    "Invalid price calculation mode. Use CALCULATED or MANUAL."
            );
        }

        return value;
    }

    // SAVE IMAGES AND VIDEOS

    private void saveImages(
            Product product,
            List<AdminProductRequest.ImageRequest> requests) {

        if (requests == null) {
            return;
        }

        Map<Long, ProductImage> existingImages = new HashMap<>();

        for (ProductImage image : product.getImages()) {
            existingImages.put(image.getId(), image);
        }

        Map<Long, ProductVariant> variants = new HashMap<>();

        for (ProductVariant variant : product.getVariants()) {
            variants.put(variant.getId(), variant);
        }

        Set<Long> processedIds = new HashSet<>();

        int primaryCount = 0;

        // Validate all media requests first.

        for (AdminProductRequest.ImageRequest request : requests) {

            if (request == null) {
                throw badRequest("Media information cannot be empty.");
            }

            String mediaType = normalizeMediaType(request.mediaType());

            if (!Set.of("IMAGE", "VIDEO").contains(mediaType)) {
                throw badRequest(
                        "Invalid media type. Use IMAGE or VIDEO."
                );
            }

            if (Boolean.TRUE.equals(request.primary())) {

                primaryCount++;

                if (!"IMAGE".equals(mediaType)) {
                    throw badRequest(
                            "Only an image can be marked as primary."
                    );
                }
            }

            if (request.imageUrl() == null
                    || request.imageUrl().isBlank()) {
                throw badRequest("Media URL is required.");
            }
        }

        if (primaryCount > 1) {
            throw badRequest(
                    "Only one primary image is allowed per product."
            );
        }

        // Clear existing primary flags before applying requested values.

        for (ProductImage existingImage : existingImages.values()) {

            if (Boolean.TRUE.equals(existingImage.getPrimary())) {

                existingImage.updateDetails(
                        existingImage.getVariant(),
                        existingImage.getImageUrl(),
                        existingImage.getAltText(),
                        existingImage.getDisplayOrder(),
                        false,
                        existingImage.getMediaType(),
                        existingImage.getThumbnailUrl()
                );
            }
        }

        imageRepository.flush();

        // Save requested images and videos.

        for (AdminProductRequest.ImageRequest request : requests) {

            String mediaType = normalizeMediaType(request.mediaType());

            ProductImage image;

            if (request.id() != null) {

                if (!processedIds.add(request.id())) {
                    throw badRequest(
                            "Duplicate media ID: " + request.id()
                    );
                }

                image = existingImages.get(request.id());

                if (image == null) {
                    throw badRequest(
                            "Media does not belong to this product: "
                                    + request.id()
                    );
                }

            } else {

                image = ProductImage.create();
                product.addImage(image);
            }

            ProductVariant variant = null;

            if (request.variantId() != null) {

                variant = variants.get(request.variantId());

                if (variant == null) {
                    throw badRequest(
                            "Media variant does not belong to this product."
                    );
                }
            }

            if (request.metalTypeId() != null) {

                variant = product.getVariants().stream()
                        .filter(v -> v.getMetalType() != null
                                && request.metalTypeId().equals(v.getMetalType().getId()))
                        .findFirst()
                        .orElseThrow(() -> badRequest(
                                "A photo is for a metal this product is not made in."
                        ));
            }

            image.updateDetails(
                    variant,
                    request.imageUrl().trim(),
                    request.altText(),
                    request.displayOrder(),
                    Boolean.TRUE.equals(request.primary()),
                    mediaType,
                    request.thumbnailUrl()
            );

            imageRepository.save(image);
        }
    }

    // SAVE SEO

    private void saveSeo(
            Product product,
            AdminProductRequest.SeoRequest request) {

        ProductSeo seo = seoRepository
                .findByProduct_Id(product.getId())
                .orElse(null);

        // Nothing sent and the product already has its web address: keep it.
        if (request == null && seo != null) {
            return;
        }

        String wanted = request == null || request.urlSlug() == null || request.urlSlug().isBlank()
                ? null
                : ProductSlugs.normalize(request.urlSlug());

        if (wanted != null && wanted.isEmpty()) {
            throw badRequest("The web address can only use letters, numbers and dashes.");
        }

        // Left empty: keep the current address, or make one from the product name.
        String slug = wanted != null
                ? wanted
                : seo != null ? seo.getUrlSlug() : ProductSlugs.forProduct(product, seoRepository);

        if ((seo == null || !slug.equals(seo.getUrlSlug()))
                && seoRepository.existsByUrlSlug(slug)) {
            throw badRequest("SEO URL slug already exists: " + slug);
        }

        if (seo == null) {
            seo = ProductSeo.create();
            product.setSeo(seo);
        }

        seo.updateDetails(
                slug,
                request == null ? null : request.seoTitle(),
                request == null ? null : request.metaDescription(),
                request == null ? null : request.metaKeywords(),
                request == null ? null : request.canonicalUrl()
        );

        seoRepository.save(seo);
    }

    // MAP PRODUCT RESPONSE

    private AdminProductResponse toResponse(Product product) {

        List<AdminProductResponse.VariantResponse> variants =
                product.getVariants().stream()
                .map(variant -> new AdminProductResponse.VariantResponse(
                        variant.getId(),
                        variant.getMetalType().getId(),
                        variant.getMetalType().getName(),
                        variant.getPurity() != null
                                ? variant.getPurity().getId() : null,
                        variant.getPurity() != null
                                ? variant.getPurity().getName() : null,
                        variant.getMetalColour(),
                        variant.getSize(),
                        variant.getMetalWeight(),
                        variant.getDiamondPieces(),
                        variant.getDiamondWeight(),
                        variant.getMakingCharge(),
                        variant.getSellingPrice(),
                        variant.getCompareAtPrice(),
                        variant.getStock(),
                        variant.getLowStockThreshold(),
                        variant.getDiamondShape(),
                        variant.getDiamondColour(),
                        variant.getDiamondClarity(),
                        variant.getCurrency(),
                        variant.getActive(),

                        variant.getPriceCalculationMode(),
                        variant.getBaseMetalRatePerGram(),
                        variant.getMetalPurityMultiplier(),
                        variant.getMetalRatePerGram(),
                        variant.getMetalCost(),
                        variant.getDiamondRatePerCarat(),
                        variant.getDiamondCost(),
                        variant.getMakingChargeRatePerGram(),
                        variant.getCalculatedMakingCharge(),
                        variant.getCalculatedTotal(),
                        variant.getPricingCalculatedAt()
                ))
                .toList();

        List<AdminProductResponse.ImageResponse> images =
                product.getImages().stream()
                .map(image -> new AdminProductResponse.ImageResponse(
                        image.getId(),
                        image.getVariant() != null
                                ? image.getVariant().getId() : null,
                        image.getImageUrl(),
                        image.getAltText(),
                        image.getDisplayOrder(),
                        image.getPrimary(),
                        image.getMediaType(),
                        image.getThumbnailUrl()
                ))
                .toList();

        ProductSeo seo = product.getSeo();

        AdminProductResponse.SeoResponse seoResponse = seo == null
                ? null
                : new AdminProductResponse.SeoResponse(
                        seo.getId(),
                        seo.getUrlSlug(),
                        seo.getSeoTitle(),
                        seo.getMetaDescription(),
                        seo.getMetaKeywords(),
                        seo.getCanonicalUrl()
                );

        return new AdminProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getShortDescription(),
                product.getDescription(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getCategory().getSlug(),
                product.getProductType(),
                product.getBadge(),
                product.getStatus(),
                product.getActive(),
                product.getTags() == null
                        ? Set.of() : Set.copyOf(product.getTags()),
                variants,
                images,
                seoResponse
        );
    }

    // VALIDATION

    private void validateProductRequest(AdminProductRequest request) {

        if (request == null) {
            throw badRequest("Product request cannot be empty.");
        }

        if (request.sku() == null || request.sku().isBlank()) {
            throw badRequest("Product SKU is required.");
        }

        if (request.name() == null || request.name().isBlank()) {
            throw badRequest("Product name is required.");
        }

        if (request.categoryId() == null) {
            throw badRequest("Product category is required.");
        }
    }

    private Product getProductOrThrow(Long id) {

        return productRepository.findWithDetailsById(id)
                .orElseThrow(() -> notFound("Product not found: " + id));
    }

    private Category getCategory(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() -> notFound("Category not found: " + id));
    }

    private String normalizeMediaType(String mediaType) {

        return mediaType == null || mediaType.isBlank()
                ? "IMAGE"
                : mediaType.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeStatus(String status, String defaultStatus) {

        String value = status == null || status.isBlank()
                ? defaultStatus
                : status.trim().toLowerCase(Locale.ROOT);

        if (value == null) {
            throw badRequest("Product status is required.");
        }

        if (!Set.of("active", "draft", "archived").contains(value)) {
            throw badRequest(
                    "Invalid product status. Use active, draft, or archived."
            );
        }

        return value;
    }

    private Set<String> normalizeTags(Set<String> tags) {

        Set<String> result = new HashSet<>();

        for (String tag : tags) {
            if (tag != null && !tag.isBlank()) {
                result.add(tag.trim());
            }
        }

        return result;
    }

    private ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    private ResponseStatusException notFound(String message) {

        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                message
        );
    }
}
