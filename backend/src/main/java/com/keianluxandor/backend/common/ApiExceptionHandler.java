
package com.keianluxandor.backend.common;

import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/**
 * Turns database rule errors into a clear "409 Conflict" answer instead of "500 Server error".
 * Database rules and constraints are managed through Flyway migrations.
 */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Map<String, String> MESSAGES = Map.ofEntries(
            Map.entry("fk_variant_purity_matches_metal",
                    "The purity does not belong to the chosen metal (for example Rose Gold with 925)."),
            Map.entry("uq_variant_options",
                    "This product already has a variant with the same metal, purity and size."),
            Map.entry("uq_product_images_one_primary",
                    "A product can have only one primary (main) photo."),
            Map.entry("chk_product_images_primary_image",
                    "A video cannot be the main image."),
            Map.entry("chk_product_images_media_type",
                    "Media type must be IMAGE or VIDEO."),
            Map.entry("products_sku_key",
                    "This SKU is already used by another product."),
            Map.entry("product_seo_url_slug_key",
                    "This URL slug is already used by another product."),
            Map.entry("categories_name_key",
                    "Another category already has this name."),
            Map.entry("categories_slug_key",
                    "Another category already uses this web address."),
            Map.entry("collections_slug_key",
                    "A collection with this web address already exists."),
            Map.entry("chk_collections_slug",
                    "The web address can only use lower-case letters, numbers and dashes."),
            Map.entry("customers_email_key",
                    "An account with this email already exists. Please sign in.")
    );

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handle(DataIntegrityViolationException ex) {
        String detail = ex.getMostSpecificCause().getMessage();

        String message = MESSAGES.entrySet().stream()
                .filter(e -> detail != null && detail.contains(e.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse("The data breaks a database rule (duplicate or missing link).");

        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, message);
    }

    /** Form errors (e.g. "password: size must be between 8 and 128") as one readable "detail". */
    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ProblemDetail handle(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        String detail = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .collect(java.util.stream.Collectors.joining("; "));
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail.isEmpty() ? "Please check the form." : detail);
    }

    /**
     * Sends the reason of a ResponseStatusException (e.g. "Category not found. ID: 7") as the "detail"
     * of the JSON answer, so the admin panel can show it. Without this, Spring hides the reason.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail handle(ResponseStatusException ex) {
        String reason = ex.getReason() == null ? "Request failed." : ex.getReason();
        return ProblemDetail.forStatusAndDetail(ex.getStatusCode(), reason);
    }

    /** A file over the upload limit (spring.servlet.multipart in application.properties). */
    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ProblemDetail handle(org.springframework.web.multipart.MaxUploadSizeExceededException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONTENT_TOO_LARGE, "The file is too large (photos at most 15 MB, videos at most 100 MB).");
    }
}
