package com.keianluxandor.backend.product;

import java.math.BigDecimal;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.keianluxandor.backend.metal.MetalType;
import com.keianluxandor.backend.metal.Purity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** One row of the "product_variants" table: a buyable version of a product. */
@Entity
@Table(name = "product_variants")
public class ProductVariant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "product_id", nullable = false)
	private Product product;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "metal_type_id", nullable = false)
	private MetalType metalType;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "purity_id")
	private Purity purity;

	@Column(name = "metal_colour", length = 50)
	private String metalColour;

	@Column(length = 30)
	private String size;

	@Column(name = "gross_weight", precision = 10, scale = 3)
	private BigDecimal grossWeight;

	@Column(name = "net_weight", precision = 10, scale = 3)
	private BigDecimal netWeight;

	@Column(name = "diamond_pieces")
	private Integer diamondPieces;

	@Column(name = "diamond_weight", precision = 10, scale = 3)
	private BigDecimal diamondWeight;

	@Column(name = "making_charge", precision = 12, scale = 2)
	private BigDecimal makingCharge;

	@Column(name = "selling_price", nullable = false, precision = 12, scale = 2)
	private BigDecimal sellingPrice;

	/** CHAR(3) in PostgreSQL, e.g. "INR" or "USD". */
	@JdbcTypeCode(SqlTypes.CHAR)
	@Column(length = 3)
	private String currency;

	@Column(name = "is_active")
	private Boolean active;

	protected ProductVariant() {
		// Required by JPA
	}

	public Long getId() {
		return id;
	}

	public Product getProduct() {
		return product;
	}

	public MetalType getMetalType() {
		return metalType;
	}

	public Purity getPurity() {
		return purity;
	}

	public String getMetalColour() {
		return metalColour;
	}

	public String getSize() {
		return size;
	}

	public BigDecimal getGrossWeight() {
		return grossWeight;
	}

	public BigDecimal getNetWeight() {
		return netWeight;
	}

	public Integer getDiamondPieces() {
		return diamondPieces;
	}

	public BigDecimal getDiamondWeight() {
		return diamondWeight;
	}

	public BigDecimal getMakingCharge() {
		return makingCharge;
	}

	public BigDecimal getSellingPrice() {
		return sellingPrice;
	}

	public String getCurrency() {
		return currency;
	}

	public Boolean getActive() {
		return active;
	}
}