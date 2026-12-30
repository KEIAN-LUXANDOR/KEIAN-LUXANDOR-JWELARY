package com.keianluxandor.backend.settings;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Settings the customer website may read. */
@RestController
@RequestMapping("/api/settings")
public class PublicSettingsController {

	private final StoreSettingsService service;
	private final ShippingSettingsService shipping;
	private final HomePageSettingsService homePage;
	private final SiteImagesService siteImages;

	public PublicSettingsController(StoreSettingsService service, ShippingSettingsService shipping, HomePageSettingsService homePage, SiteImagesService siteImages) {
		this.service = service;
		this.shipping = shipping;
		this.homePage = homePage;
		this.siteImages = siteImages;
	}

	/** GET /api/settings/public → { "usdToInr": 96, "usdToInrUpdatedAt": "…" } */
	@GetMapping("/public")
	public ExchangeRateResponse publicSettings() {
		return service.getExchangeRate();
	}

	/** GET /api/settings/shipping → { "freeFromUsd": 500, "usUsd": 25, "internationalUsd": 60 } */
	@GetMapping("/shipping")
	public ShippingSettings shipping() {
		return shipping.get();
	}

	/** GET /api/settings/home-page → { "productIds": [48, 2] }, or null when nothing was chosen yet */
	@GetMapping("/home-page")
	public HomePageSettings homePage() {
		return homePage.get();
	}

	/** GET /api/settings/site-images → { "beads": "/media/….webp" }, only the pictures changed in Admin → Pages */
	@GetMapping("/site-images")
	public java.util.Map<String, String> siteImages() {
		return siteImages.get();
	}
}
