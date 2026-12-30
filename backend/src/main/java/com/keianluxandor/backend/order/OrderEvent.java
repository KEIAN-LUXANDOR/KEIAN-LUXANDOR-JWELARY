package com.keianluxandor.backend.order;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One step in an order's history (table "order_events", V009). */
@Entity
@Table(name = "order_events")
public class OrderEvent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "order_id", nullable = false)
	private Long orderId;

	@Column(nullable = false, length = 30)
	private String status;

	@Column(length = 500)
	private String note;

	@Column(name = "created_at", nullable = false)
	private Instant createdAt;

	protected OrderEvent() {
		// Required by JPA
	}

	public OrderEvent(Long orderId, String status, String note) {
		this.orderId = orderId;
		this.status = status;
		this.note = note;
		this.createdAt = Instant.now();
	}

	public Long getOrderId() { return orderId; }
	public String getStatus() { return status; }
	public String getNote() { return note; }
	public Instant getCreatedAt() { return createdAt; }
}
