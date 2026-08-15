package com.ecommerce.shop.service;

import com.ecommerce.shop.dto.OrderDTO.*;
import com.ecommerce.shop.entity.OrderStatus;

import java.util.List;

public interface OrderService {
    OrderResponse checkout(String userEmail, CheckoutRequest request);
    List<OrderResponse> getUserOrders(String userEmail);
    OrderResponse getOrderById(String userEmail, Long orderId);
    List<OrderResponse> getAllOrdersForAdmin();
    OrderResponse updateOrderStatus(Long orderId, OrderStatus status);
}
