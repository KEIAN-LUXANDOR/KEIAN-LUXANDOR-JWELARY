package com.keianluxandor.backend.order;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One line of an order (table "order_items", V009). Name, metal and price are copied so later product edits don't change old orders. */
@Entity
@Table(name = "order_items")
public class OrderItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "order_id", nullable = false)
	private Long orderId;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "variant_id")
	private Long variantId;

	@Column(length = 100)
	private String sku;

	@Column(name = "product_name", nullable = false, length = 255)
	private String productName;

	@Column(length = 100)
	private String metal;

	@Column(length = 30)
	private String size;

	@Column(name = "image_url", length = 500)
	private String imageUrl;

	@Column(nullable = false)
	private Integer quantity;

	@Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
	private BigDecimal unitPrice;

	@Column(name = "unit_price_inr", precision = 12, scale = 2)
	private BigDecimal unitPriceInr;

	@Column(name = "line_total", nullable = false, precision = 12, scale = 2)
	private BigDecimal lineTotal;

	protected OrderItem() {
		// Required by JPA
	}

	public OrderItem(Long orderId, Long productId, Long variantId, String sku, String productName, String metal, String size,
			String imageUrl, int quantity, BigDecimal unitPrice, BigDecimal unitPriceInr) {
		this.orderId = orderId;
		this.productId = productId;
		this.variantId = variantId;
		this.sku = sku;
		this.productName = productName;
		this.metal = metal;
		this.size = size;
		this.imageUrl = imageUrl;
		this.quantity = quantity;
		this.unitPrice = unitPrice;
		this.unitPriceInr = unitPriceInr;
		this.lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity));
	}

	public Long getOrderId() { return orderId; }
	public Long getProductId() { return productId; }
	public Long getVariantId() { return variantId; }
	public String getSku() { return sku; }
	public String getProductName() { return productName; }
	public String getMetal() { return metal; }
	public String getSize() { return size; }
	public String getImageUrl() { return imageUrl; }
	public Integer getQuantity() { return quantity; }
	public BigDecimal getUnitPrice() { return unitPrice; }
	public BigDecimal getLineTotal() { return lineTotal; }
}
