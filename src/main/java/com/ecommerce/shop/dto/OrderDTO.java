package com.ecommerce.shop.dto;

import com.ecommerce.shop.entity.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDTO {

    public static class CheckoutRequest {
        @NotBlank(message = "Shipping address is required")
        private String shippingAddress;

        @NotBlank(message = "Payment method is required")
        private String paymentMethod;

        public String getShippingAddress() { return shippingAddress; }
        public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }

        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    }

    public static class OrderItemResponse {
        private Long id;
        private Long productId;
        private String productName;
        private String productImage;
        private BigDecimal price;
        private Integer quantity;

        public OrderItemResponse(Long id, Long productId, String productName, String productImage, BigDecimal price, Integer quantity) {
            this.id = id;
            this.productId = productId;
            this.productName = productName;
            this.productImage = productImage;
            this.price = price;
            this.quantity = quantity;
        }

        public Long getId() { return id; }
        public Long getProductId() { return productId; }
        public String getProductName() { return productName; }
        public String getProductImage() { return productImage; }
        public BigDecimal getPrice() { return price; }
        public Integer getQuantity() { return quantity; }
    }

    public static class OrderResponse {
        private Long id;
        private Long userId;
        private String userName;
        private String userEmail;
        private BigDecimal totalAmount;
        private OrderStatus status;
        private String shippingAddress;
        private String paymentMethod;
        private LocalDateTime createdAt;
        private List<OrderItemResponse> items;

        public OrderResponse(Long id, Long userId, String userName, String userEmail, BigDecimal totalAmount, OrderStatus status, String shippingAddress, String paymentMethod, LocalDateTime createdAt, List<OrderItemResponse> items) {
            this.id = id;
            this.userId = userId;
            this.userName = userName;
            this.userEmail = userEmail;
            this.totalAmount = totalAmount;
            this.status = status;
            this.shippingAddress = shippingAddress;
            this.paymentMethod = paymentMethod;
            this.createdAt = createdAt;
            this.items = items;
        }

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public String getUserName() { return userName; }
        public String getUserEmail() { return userEmail; }
        public BigDecimal getTotalAmount() { return totalAmount; }
        public OrderStatus getStatus() { return status; }
        public String getShippingAddress() { return shippingAddress; }
        public String getPaymentMethod() { return paymentMethod; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public List<OrderItemResponse> getItems() { return items; }
    }

    public static class StatusUpdateRequest {
        @NotNull(message = "Order status is required")
        private OrderStatus status;

        public OrderStatus getStatus() { return status; }
        public void setStatus(OrderStatus status) { this.status = status; }
    }
}
