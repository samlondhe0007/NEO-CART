package com.ecommerce.shop.service;

import com.ecommerce.shop.dto.CartDTO.*;

public interface CartService {
    CartResponse getUserCart(String userEmail);
    CartResponse addToCart(String userEmail, CartItemRequest request);
    CartResponse updateCartItem(String userEmail, Long cartItemId, Integer quantity);
    CartResponse removeCartItem(String userEmail, Long cartItemId);
    void clearCart(String userEmail);
}
