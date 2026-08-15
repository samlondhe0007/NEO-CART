package com.ecommerce.shop.service;

import com.ecommerce.shop.dto.AuthDTOs.*;
import com.ecommerce.shop.entity.User;

public interface UserService {
    AuthResponse registerUser(RegisterRequest request);
    AuthResponse loginUser(LoginRequest request);
    User getCurrentUser(String email);
    UserSummaryDTO getUserSummary(String email);
}
