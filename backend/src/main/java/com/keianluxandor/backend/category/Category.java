package com.keianluxandor.backend.category;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One row of the "categories" table, e.g. Rings. */
@Entity
@Table(name = "categories")
public class Category {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(nullable = false, length = 120)
	private String slug;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "is_active")
	private Boolean active;

	protected Category() {
		// Required by JPA
	}

	/** New category (Admin -> Categories -> Add category). */
	public Category(String name, String slug, String description, Boolean active) {
		update(name, slug, description, active);
	}

	/** Changes all editable fields at once. */
	public void update(String name, String slug, String description, Boolean active) {
		this.name = name;
		this.slug = slug;
		this.description = description;
		this.active = active == null ? Boolean.TRUE : active;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getSlug() {
		return slug;
	}

	public String getDescription() {
		return description;
	}

	public Boolean getActive() {
		return active;
	}
}
