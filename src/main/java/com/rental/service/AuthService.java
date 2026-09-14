package com.rental.service;

import com.rental.dto.auth.AuthResponse;
import com.rental.dto.auth.LoginRequest;
import com.rental.dto.auth.RegisterRequest;
import com.rental.dto.user.UserSummaryDto;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserSummaryDto getCurrentUser(String email);
}
