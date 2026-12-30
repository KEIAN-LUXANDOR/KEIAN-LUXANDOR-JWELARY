
package com.keianluxandor.backend.admin.settings;

import com.keianluxandor.backend.settings.ExchangeRateRequest;
import com.keianluxandor.backend.settings.ExchangeRateResponse;
import com.keianluxandor.backend.settings.HomePageSettings;
import com.keianluxandor.backend.settings.HomePageSettingsService;
import com.keianluxandor.backend.settings.JewelleryPricingService;
import com.keianluxandor.backend.settings.PricingSettingsRequest;
import com.keianluxandor.backend.settings.PricingSettingsResponse;
import com.keianluxandor.backend.settings.ShippingSettings;
import com.keianluxandor.backend.settings.ShippingSettingsService;
import com.keianluxandor.backend.settings.SiteImagesService;
import com.keianluxandor.backend.settings.StoreSettingsService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

import jakarta.validation.Valid;

/**
 * Admin panel settings:
 * - USD to INR exchange rate
 * - Jewellery pricing rates
 * - Shipping charges
 * - Home page products
 * - Pictures of the header, home page and footer
 * Only the signed-in admin can call these (SecurityConfig: /api/admin/** needs the ADMIN role).
 */
@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private final StoreSettingsService storeSettingsService;
    private final JewelleryPricingService jewelleryPricingService;
    private final ShippingSettingsService shippingSettingsService;
    private final HomePageSettingsService homePageSettingsService;
    private final SiteImagesService siteImagesService;

    public AdminSettingsController(
            StoreSettingsService storeSettingsService,
            JewelleryPricingService jewelleryPricingService,
            ShippingSettingsService shippingSettingsService,
            HomePageSettingsService homePageSettingsService,
            SiteImagesService siteImagesService
    ) {
        this.storeSettingsService = storeSettingsService;
        this.jewelleryPricingService = jewelleryPricingService;
        this.shippingSettingsService = shippingSettingsService;
        this.homePageSettingsService = homePageSettingsService;
        this.siteImagesService = siteImagesService;
    }

    /**
     * GET /api/admin/settings/exchange-rate
     */
    @GetMapping("/exchange-rate")
    public ExchangeRateResponse getExchangeRate() {
        return storeSettingsService.getExchangeRate();
    }

    /**
     * PUT /api/admin/settings/exchange-rate
     * Example: { "usdToInr": 96.2 }
     */
    @PutMapping("/exchange-rate")
    public ExchangeRateResponse saveExchangeRate(
            @Valid @RequestBody ExchangeRateRequest request
    ) {
        return storeSettingsService.saveExchangeRate(request.usdToInr());
    }

    /** GET /api/admin/settings/shipping */
    @GetMapping("/shipping")
    public ShippingSettings getShipping() {
        return shippingSettingsService.get();
    }

    /** PUT /api/admin/settings/shipping { "freeFromUsd": 500, "usUsd": 25, "internationalUsd": 60 } */
    @PutMapping("/shipping")
    public ShippingSettings saveShipping(@Valid @RequestBody ShippingSettings request) {
        return shippingSettingsService.save(request);
    }

    /** GET /api/admin/settings/home-page */
    @GetMapping("/home-page")
    public HomePageSettings getHomePage() {
        return homePageSettingsService.get();
    }

    /** PUT /api/admin/settings/home-page { "productIds": [48, 2, 51] } — the products of "Pieces We Love", in this order */
    @PutMapping("/home-page")
    public HomePageSettings saveHomePage(@RequestBody HomePageSettings request) {
        return homePageSettingsService.save(request);
    }

    /** GET /api/admin/settings/site-images */
    @GetMapping("/site-images")
    public Map<String, String> getSiteImages() {
        return siteImagesService.get();
    }

    /** PUT /api/admin/settings/site-images { "beads": "/media/….webp", "craft": "" } — only these change; "" = the website's own picture */
    @PutMapping("/site-images")
    public Map<String, String> saveSiteImages(@RequestBody Map<String, String> changes) {
        return siteImagesService.save(changes);
    }

    /**
     * GET /api/admin/settings/jewellery-pricing
     */
    @GetMapping("/jewellery-pricing")
    public PricingSettingsResponse getJewelleryPricing() {
        return jewelleryPricingService.getPricingSettings();
    }

    /**
     * PUT /api/admin/settings/jewellery-pricing
     */
    @PutMapping("/jewellery-pricing")
    public PricingSettingsResponse saveJewelleryPricing(
            @Valid @RequestBody PricingSettingsRequest request
    ) {
        return jewelleryPricingService.savePricingSettings(request);
    }
}
