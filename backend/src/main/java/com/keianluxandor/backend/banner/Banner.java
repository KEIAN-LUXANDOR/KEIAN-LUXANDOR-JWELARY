package com.keianluxandor.backend.banner;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One row of the "banners" table (V008), e.g. the home page's main banner. */
@Entity
@Table(name = "banners")
public class Banner {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 160)
	private String title;

	@Column(length = 160)
	private String subtitle;

	@Column(name = "body_text", length = 400)
	private String text;

	@Column(name = "image_url", nullable = false, length = 500)
	private String image;

	@Column(name = "mobile_image_url", length = 500)
	private String mobileImage;

	@Column(nullable = false, length = 20)
	private String layout;

	@Column(name = "cta_label", length = 80)
	private String ctaLabel;

	@Column(name = "cta_link", length = 300)
	private String ctaLink;

	@Column(nullable = false, length = 40)
	private String placement;

	@Column(nullable = false)
	private Integer position;

	@Column(name = "is_active", nullable = false)
	private Boolean active;

	@Column(name = "updated_at")
	private OffsetDateTime updatedAt;

	protected Banner() {
		// Required by JPA
	}

	public Banner(BannerRequest request) {
		update(request);
	}

	public void update(BannerRequest r) {
		this.title = r.title().trim();
		this.subtitle = blankToNull(r.subtitle());
		this.text = blankToNull(r.text());
		this.image = r.image().trim();
		this.mobileImage = blankToNull(r.mobileImage());
		this.layout = "full".equals(r.layout()) ? "full" : "wide";
		this.ctaLabel = blankToNull(r.ctaLabel());
		this.ctaLink = blankToNull(r.ctaLink());
		this.placement = r.placement() == null || r.placement().isBlank() ? "home-hero" : r.placement().trim();
		this.position = r.position() == null ? 1 : r.position();
		this.active = r.active() == null ? Boolean.TRUE : r.active();
		this.updatedAt = OffsetDateTime.now();
	}

	private static String blankToNull(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	public Long getId() { return id; }
	public String getTitle() { return title; }
	public String getSubtitle() { return subtitle; }
	public String getText() { return text; }
	public String getImage() { return image; }
	public String getMobileImage() { return mobileImage; }
	public String getLayout() { return layout; }
	public String getCtaLabel() { return ctaLabel; }
	public String getCtaLink() { return ctaLink; }
	public String getPlacement() { return placement; }
	public Integer getPosition() { return position; }
	public Boolean getActive() { return active; }
}
