package com.ecommerce.shop.controller;

import com.ecommerce.shop.dto.ApiResponse;
import com.ecommerce.shop.dto.OrderDTO.*;
import com.ecommerce.shop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(
            Authentication authentication,
            @Valid @RequestBody CheckoutRequest request) {
        OrderResponse order = orderService.checkout(authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Order placed successfully!", order));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(Authentication authentication) {
        List<OrderResponse> orders = orderService.getUserOrders(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User orders retrieved", orders));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            Authentication authentication,
            @PathVariable Long id) {
        OrderResponse order = orderService.getOrderById(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Order details retrieved", order));
    }
}
