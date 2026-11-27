package com.rental.security;

import com.rental.security.jwt.CustomAccessDeniedHandler;
import com.rental.security.jwt.JwtAuthenticationEntryPoint;
import com.rental.security.jwt.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsServiceImpl userDetailsService;
    private final JwtAuthenticationEntryPoint jwtAuthEntryPoint;
    private final CustomAccessDeniedHandler customAccessDeniedHandler;

    @Value("${application.security.cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private List<String> allowedOrigins;

    @Value("${application.security.cors.allowed-methods:GET,POST,PUT,PATCH,DELETE,OPTIONS}")
    private List<String> allowedMethods;

    @Value("${application.security.cors.allowed-headers:Authorization,Content-Type,X-Requested-With,Accept}")
    private List<String> allowedHeaders;

    @Value("${application.security.cors.allow-credentials:true}")
    private boolean allowCredentials;

    @Value("${application.security.cors.max-age:3600}")
    private long maxAge;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(jwtAuthEntryPoint)
                        .accessDeniedHandler(customAccessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        // Public Auth Endpoints
                        .requestMatchers("/auth/**", "/api/v1/auth/**").permitAll()
                        // Public Property Catalog browsing
                        .requestMatchers(HttpMethod.GET, "/properties/**", "/api/v1/properties/**").permitAll()
                        // Spring error endpoint
                        .requestMatchers("/error").permitAll()
                        // Role-based restrictions on Properties
                        .requestMatchers(HttpMethod.POST, "/properties/**", "/api/v1/properties/**").hasAnyRole("OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/properties/**", "/api/v1/properties/**").hasAnyRole("OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/properties/**", "/api/v1/properties/**").hasAnyRole("OWNER", "ADMIN")
                        // Role-based restrictions on Rental Requests
                        .requestMatchers(HttpMethod.POST, "/rental-requests/*/approve", "/api/v1/rental-requests/*/approve").hasAnyRole("OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/rental-requests/*/reject", "/api/v1/rental-requests/*/reject").hasAnyRole("OWNER", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/rental-requests/*/cancel", "/api/v1/rental-requests/*/cancel").hasRole("TENANT")
                        .requestMatchers(HttpMethod.POST, "/rental-requests", "/api/v1/rental-requests").hasRole("TENANT")
                        .requestMatchers(HttpMethod.POST, "/rental-requests/**", "/api/v1/rental-requests/**").hasAnyRole("TENANT", "OWNER", "ADMIN")
                        // Admin-only endpoints
                        .requestMatchers("/admin/**", "/api/v1/admin/**").hasRole("ADMIN")
                        // All other endpoints require authenticated context
                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        // High-security 12 rounds salted BCrypt
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(allowedMethods);
        configuration.setAllowedHeaders(allowedHeaders);
        configuration.setAllowCredentials(allowCredentials);
        configuration.setMaxAge(maxAge);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
