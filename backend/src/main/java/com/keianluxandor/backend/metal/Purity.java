package com.keianluxandor.backend.metal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** One row of the "purities" table, e.g. 18K for Yellow Gold. */
@Entity
@Table(name = "purities")
public class Purity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "metal_type_id", nullable = false)
	private MetalType metalType;

	@Column(nullable = false, length = 30)
	private String name;

	@Column(name = "is_active")
	private Boolean active;

	protected Purity() {
		// Required by JPA
	}

	public Long getId() {
		return id;
	}

	public MetalType getMetalType() {
		return metalType;
	}

	public String getName() {
		return name;
	}

	public Boolean getActive() {
		return active;
	}
}