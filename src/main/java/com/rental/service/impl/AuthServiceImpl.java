package com.rental.service.impl;

import com.rental.dto.auth.AuthResponse;
import com.rental.dto.auth.LoginRequest;
import com.rental.dto.auth.RegisterRequest;
import com.rental.dto.user.UserSummaryDto;
import com.rental.entity.User;
import com.rental.entity.enums.RoleType;
import com.rental.entity.enums.UserStatus;
import com.rental.exception.AccountDisabledException;
import com.rental.exception.InvalidCredentialsException;
import com.rental.exception.ResourceAlreadyExistsException;
import com.rental.exception.ResourceNotFoundException;
import com.rental.mapper.UserMapper;
import com.rental.repository.UserRepository;
import com.rental.security.UserPrincipal;
import com.rental.security.jwt.JwtService;
import com.rental.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Attempting registration for email: {}", request.getEmail());

        if (request.getRole() == RoleType.ADMIN) {
            throw new IllegalArgumentException("Registration with role ADMIN is forbidden via public endpoints.");
        }

        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new ResourceAlreadyExistsException("User already exists with email: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .phoneNumber(request.getPhoneNumber() != null ? request.getPhoneNumber().trim() : null)
                .role(request.getRole())
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);
        UserPrincipal userPrincipal = new UserPrincipal(savedUser);

        String token = jwtService.generateToken(
                userPrincipal,
                savedUser.getId(),
                savedUser.getRole().name(),
                savedUser.getFirstName() + " " + savedUser.getLastName()
        );

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtService.getExpirationTimeMs() / 1000)
                .user(userMapper.toSummaryDto(savedUser))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        log.info("Attempting authentication for email: {}", email);

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (BadCredentialsException e) {
            log.warn("Authentication failed for email: {}", email);
            throw new InvalidCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AccountDisabledException("Account is suspended or inactive");
        }

        UserPrincipal userPrincipal = new UserPrincipal(user);
        String token = jwtService.generateToken(
                userPrincipal,
                user.getId(),
                user.getRole().name(),
                user.getFirstName() + " " + user.getLastName()
        );

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtService.getExpirationTimeMs() / 1000)
                .user(userMapper.toSummaryDto(user))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserSummaryDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return userMapper.toSummaryDto(user);
    }
}
