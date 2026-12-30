package com.keianluxandor.backend.settings;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One row of the "store_settings" table, e.g. usd_to_inr = 96. */
@Entity
@Table(name = "store_settings")
public class StoreSetting {

	@Id
	@Column(name = "setting_key", length = 60)
	private String key;

	@Column(name = "setting_value", nullable = false, length = 500)
	private String value;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected StoreSetting() {
		// Required by JPA
	}

	public StoreSetting(String key, String value) {
		this.key = key;
		this.value = value;
		this.updatedAt = Instant.now();
	}

	public String getKey() {
		return key;
	}

	public String getValue() {
		return value;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}

	public void setValue(String value) {
		this.value = value;
		this.updatedAt = Instant.now();
	}
}
