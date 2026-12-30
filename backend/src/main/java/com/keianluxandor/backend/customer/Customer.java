package com.keianluxandor.backend.customer;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One row of the "customers" table (V009): a shopper with an account. */
@Entity
@Table(name = "customers")
public class Customer {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "first_name", nullable = false, length = 80)
	private String firstName;

	@Column(name = "last_name", nullable = false, length = 80)
	private String lastName;

	@Column(nullable = false, length = 254)
	private String email;

	@Column(length = 40)
	private String phone;

	@Column(name = "password_hash", nullable = false, length = 100)
	private String passwordHash;

	@Column(nullable = false, length = 20)
	private String status = "active";

	@Column(name = "marketing_opt_in", nullable = false)
	private Boolean marketingOptIn = Boolean.FALSE;

	@Column(length = 2000)
	private String notes;

	@Column(name = "password_version", nullable = false)
	private Integer passwordVersion = 0;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected Customer() {
		// Required by JPA
	}

	public Customer(String firstName, String lastName, String email, String passwordHash) {
		this.firstName = firstName;
		this.lastName = lastName;
		this.email = email;
		this.passwordHash = passwordHash;
		this.createdAt = Instant.now();
		this.updatedAt = this.createdAt;
	}

	public void updateProfile(String firstName, String lastName, String phone) {
		this.firstName = firstName;
		this.lastName = lastName;
		this.phone = phone;
		this.updatedAt = Instant.now();
	}

	/** Admin → Customers: block / unblock, notes, marketing choice. Null leaves a value unchanged. */
	public void updateByAdmin(String status, String notes, Boolean marketingOptIn) {
		if (status != null) this.status = status;
		if (notes != null) this.notes = notes;
		if (marketingOptIn != null) this.marketingOptIn = marketingOptIn;
		this.updatedAt = Instant.now();
	}

	/** New password; every earlier sign-in token stops working. */
	public void changePassword(String passwordHash) {
		this.passwordHash = passwordHash;
		this.passwordVersion = (passwordVersion == null ? 0 : passwordVersion) + 1;
		this.updatedAt = Instant.now();
	}

	public boolean isBlocked() {
		return "blocked".equals(status);
	}

	public Long getId() { return id; }
	public String getFirstName() { return firstName; }
	public String getLastName() { return lastName; }
	public String getEmail() { return email; }
	public String getPhone() { return phone; }
	public String getPasswordHash() { return passwordHash; }
	public int getPasswordVersion() { return passwordVersion == null ? 0 : passwordVersion; }
	public String getStatus() { return status; }
	public Boolean getMarketingOptIn() { return marketingOptIn; }
	public String getNotes() { return notes; }
	public Instant getCreatedAt() { return createdAt; }
}
