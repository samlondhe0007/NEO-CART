package com.ecommerce.shop.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class CartDTO {

    public static class CartItemRequest {
        @NotNull(message = "Product ID is required")
        private Long productId;

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }

    public static class CartItemResponse {
        private Long id;
        private ProductDTO product;
        private Integer quantity;
        private BigDecimal subtotal;

        public CartItemResponse(Long id, ProductDTO product, Integer quantity, BigDecimal subtotal) {
            this.id = id;
            this.product = product;
            this.quantity = quantity;
            this.subtotal = subtotal;
        }

        public Long getId() { return id; }
        public ProductDTO getProduct() { return product; }
        public Integer getQuantity() { return quantity; }
        public BigDecimal getSubtotal() { return subtotal; }
    }

    public static class CartResponse {
        private List<CartItemResponse> items;
        private BigDecimal totalAmount;

        public CartResponse(List<CartItemResponse> items, BigDecimal totalAmount) {
            this.items = items;
            this.totalAmount = totalAmount;
        }

        public List<CartItemResponse> getItems() { return items; }
        public BigDecimal getTotalAmount() { return totalAmount; }
    }
}
