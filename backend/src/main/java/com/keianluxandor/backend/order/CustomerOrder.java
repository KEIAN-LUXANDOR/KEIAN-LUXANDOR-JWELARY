package com.keianluxandor.backend.order;

import java.math.BigDecimal;
import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One row of the "orders" table (V009). Prices are in USD, as the customer saw them. */
@Entity
@Table(name = "orders")
public class CustomerOrder {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "order_number", nullable = false, length = 20)
	private String orderNumber;

	@Column(name = "customer_id")
	private Long customerId;

	@Column(nullable = false, length = 254)
	private String email;

	@Column(nullable = false, length = 30)
	private String status;

	@Column(name = "payment_method", nullable = false, length = 30)
	private String paymentMethod;

	@Column(name = "payment_status", nullable = false, length = 20)
	private String paymentStatus;

	@Column(nullable = false, length = 3)
	private String currency = "USD";

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal subtotal;

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal shipping;

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal total;

	@Column(name = "usd_to_inr", precision = 12, scale = 4)
	private BigDecimal usdToInr;

	@Column(name = "ship_first_name", nullable = false, length = 80)
	private String shipFirstName;

	@Column(name = "ship_last_name", nullable = false, length = 80)
	private String shipLastName;

	@Column(name = "ship_line1", nullable = false, length = 200)
	private String shipLine1;

	@Column(name = "ship_line2", length = 200)
	private String shipLine2;

	@Column(name = "ship_city", nullable = false, length = 100)
	private String shipCity;

	@Column(name = "ship_state", length = 100)
	private String shipState;

	@Column(name = "ship_zip", nullable = false, length = 20)
	private String shipZip;

	@Column(name = "ship_country", nullable = false, length = 80)
	private String shipCountry;

	@Column(name = "ship_phone", length = 40)
	private String shipPhone;

	@Column(name = "tracking_number", length = 100)
	private String trackingNumber;

	@Column(length = 2000)
	private String notes;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected CustomerOrder() {
		// Required by JPA
	}

	public CustomerOrder(String orderNumber, Long customerId, String email, String paymentMethod, BigDecimal usdToInr) {
		this.orderNumber = orderNumber;
		this.customerId = customerId;
		this.email = email;
		this.paymentMethod = paymentMethod;
		this.usdToInr = usdToInr;
		this.status = OrderStatuses.AWAITING_PAYMENT;
		this.paymentStatus = "Pending";
		this.subtotal = BigDecimal.ZERO;
		this.shipping = BigDecimal.ZERO;
		this.total = BigDecimal.ZERO;
		this.createdAt = Instant.now();
		this.updatedAt = this.createdAt;
	}

	public void shipTo(String firstName, String lastName, String line1, String line2, String city, String state, String zip, String country, String phone) {
		this.shipFirstName = firstName;
		this.shipLastName = lastName;
		this.shipLine1 = line1;
		this.shipLine2 = line2;
		this.shipCity = city;
		this.shipState = state;
		this.shipZip = zip;
		this.shipCountry = country;
		this.shipPhone = phone;
	}

	public void setTotals(BigDecimal subtotal, BigDecimal shipping) {
		this.subtotal = subtotal;
		this.shipping = shipping;
		this.total = subtotal.add(shipping);
	}

	/** Admin → Orders. Null leaves a value unchanged. */
	public void updateByAdmin(String status, String paymentStatus, String trackingNumber, String notes) {
		if (status != null) this.status = status;
		if (paymentStatus != null) this.paymentStatus = paymentStatus;
		if (trackingNumber != null) this.trackingNumber = trackingNumber.isBlank() ? null : trackingNumber.trim();
		if (notes != null) this.notes = notes.isBlank() ? null : notes.trim();
		this.updatedAt = Instant.now();
	}

	public Long getId() { return id; }
	public String getOrderNumber() { return orderNumber; }
	public Long getCustomerId() { return customerId; }
	public String getEmail() { return email; }
	public String getStatus() { return status; }
	public String getPaymentMethod() { return paymentMethod; }
	public String getPaymentStatus() { return paymentStatus; }
	public String getCurrency() { return currency; }
	public BigDecimal getSubtotal() { return subtotal; }
	public BigDecimal getShipping() { return shipping; }
	public BigDecimal getTotal() { return total; }
	public BigDecimal getUsdToInr() { return usdToInr; }
	public String getShipFirstName() { return shipFirstName; }
	public String getShipLastName() { return shipLastName; }
	public String getShipLine1() { return shipLine1; }
	public String getShipLine2() { return shipLine2; }
	public String getShipCity() { return shipCity; }
	public String getShipState() { return shipState; }
	public String getShipZip() { return shipZip; }
	public String getShipCountry() { return shipCountry; }
	public String getShipPhone() { return shipPhone; }
	public String getTrackingNumber() { return trackingNumber; }
	public String getNotes() { return notes; }
	public Instant getCreatedAt() { return createdAt; }
}
