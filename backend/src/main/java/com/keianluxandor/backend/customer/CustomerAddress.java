package com.keianluxandor.backend.customer;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One saved address of a customer (table "customer_addresses", V009). */
@Entity
@Table(name = "customer_addresses")
public class CustomerAddress {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "customer_id", nullable = false)
	private Long customerId;

	@Column(name = "first_name", nullable = false, length = 80)
	private String firstName;

	@Column(name = "last_name", nullable = false, length = 80)
	private String lastName;

	@Column(nullable = false, length = 200)
	private String line1;

	@Column(length = 200)
	private String line2;

	@Column(nullable = false, length = 100)
	private String city;

	@Column(length = 100)
	private String state;

	@Column(nullable = false, length = 20)
	private String zip;

	@Column(nullable = false, length = 80)
	private String country;

	@Column(length = 40)
	private String phone;

	@Column(name = "is_default", nullable = false)
	private Boolean isDefault = Boolean.FALSE;

	@Column(nullable = false)
	private Integer position = 1;

	protected CustomerAddress() {
		// Required by JPA
	}

	public CustomerAddress(Long customerId, AddressDto a, boolean isDefault, int position) {
		this.customerId = customerId;
		this.firstName = a.firstName().trim();
		this.lastName = a.lastName().trim();
		this.line1 = a.line1().trim();
		this.line2 = AddressDto.blankToNull(a.line2());
		this.city = a.city().trim();
		this.state = AddressDto.blankToNull(a.state());
		this.zip = a.zipOrEmpty();
		this.country = a.country().trim();
		this.phone = AddressDto.blankToNull(a.phone());
		this.isDefault = isDefault;
		this.position = position;
	}

	public AddressDto toDto() {
		return new AddressDto(String.valueOf(id), firstName, lastName, line1, nz(line2), city, nz(state), zip, country, nz(phone), Boolean.TRUE.equals(isDefault));
	}

	private static String nz(String s) {
		return s == null ? "" : s;
	}

	public Long getId() { return id; }
	public Long getCustomerId() { return customerId; }
	public boolean isDefaultAddress() { return Boolean.TRUE.equals(isDefault); }
}
