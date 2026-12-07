package com.keianluxandor.backend.product;

import java.util.ArrayList;
import java.util.List;

import com.keianluxandor.backend.category.Category;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** One row of the "products" table: one jewellery design. */
@Entity
@Table(name = "products")
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "category_id", nullable = false)
	private Category category;

	@Column(nullable = false, unique = true, length = 100)
	private String sku;

	@Column(nullable = false, length = 200)
	private String name;

	@Column(name = "short_description", length = 300)
	private String shortDescription;

	@Column(columnDefinition = "text")
	private String description;

	@Column(name = "is_active")
	private Boolean active;

	/** All buyable versions of this design (metal, purity, size). */
	@OneToMany(mappedBy = "product")
	@OrderBy("id ASC")
	private List<ProductVariant> variants = new ArrayList<>();

	protected Product() {
		// Required by JPA
	}

	public Long getId() {
		return id;
	}

	public Category getCategory() {
		return category;
	}

	public String getSku() {
		return sku;
	}

	public String getName() {
		return name;
	}

	public String getShortDescription() {
		return shortDescription;
	}

	public String getDescription() {
		return description;
	}

	public Boolean getActive() {
		return active;
	}

	public List<ProductVariant> getVariants() {
		return variants;
	}
}