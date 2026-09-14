package com.rental.config;

import com.rental.entity.Property;
import com.rental.entity.User;
import com.rental.entity.enums.PropertyStatus;
import com.rental.entity.enums.PropertyType;
import com.rental.entity.enums.RoleType;
import com.rental.entity.enums.UserStatus;
import com.rental.repository.PropertyRepository;
import com.rental.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        bootstrapAdminUser();
        bootstrapDemoOwnerAndProperties();
        bootstrapDemoTenant();
    }

    private void bootstrapAdminUser() {
        if (!userRepository.existsByEmail("admin@rental.com")) {
            log.info("Bootstrapping default administrative user: admin@rental.com");
            User admin = User.builder()
                    .email("admin@rental.com")
                    .passwordHash(passwordEncoder.encode("Admin@123456"))
                    .firstName("System")
                    .lastName("Administrator")
                    .phoneNumber("+1000000000")
                    .role(RoleType.ADMIN)
                    .status(UserStatus.ACTIVE)
                    .build();
            userRepository.save(admin);
            log.info("Default administrator initialized successfully.");
        }
    }

    private void bootstrapDemoOwnerAndProperties() {
        if (!userRepository.existsByEmail("owner@rental.com")) {
            log.info("Bootstrapping demo owner and properties");
            User owner = User.builder()
                    .email("owner@rental.com")
                    .passwordHash(passwordEncoder.encode("Owner@123456"))
                    .firstName("Sarah")
                    .lastName("Connor")
                    .phoneNumber("+1555123456")
                    .role(RoleType.OWNER)
                    .status(UserStatus.ACTIVE)
                    .build();
            User savedOwner = userRepository.save(owner);

            Property p1 = Property.builder()
                    .owner(savedOwner)
                    .title("Downtown Luxury High-Rise Apartment")
                    .description("Spacious 2BHK corner unit with panoramic skyline views and modern amenities.")
                    .addressLine1("100 Congress Ave")
                    .addressLine2("Apt 1402")
                    .city("Austin")
                    .state("TX")
                    .postalCode("78701")
                    .monthlyRent(new BigDecimal("2800.00"))
                    .securityDeposit(new BigDecimal("2800.00"))
                    .bedrooms(2)
                    .bathrooms(2)
                    .propertyType(PropertyType.APARTMENT)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p2 = Property.builder()
                    .owner(savedOwner)
                    .title("Cozy Suburban Family Home")
                    .description("Beautiful 3-bedroom house with private fenced backyard and 2-car garage.")
                    .addressLine1("742 Evergreen Terrace")
                    .city("Austin")
                    .state("TX")
                    .postalCode("78704")
                    .monthlyRent(new BigDecimal("3500.00"))
                    .securityDeposit(new BigDecimal("3500.00"))
                    .bedrooms(3)
                    .bathrooms(2)
                    .propertyType(PropertyType.HOUSE)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            propertyRepository.save(p1);
            propertyRepository.save(p2);
            log.info("Demo properties initialized successfully.");
        }
    }

    private void bootstrapDemoTenant() {
        if (!userRepository.existsByEmail("tenant@rental.com")) {
            log.info("Bootstrapping demo tenant: tenant@rental.com");
            User tenant = User.builder()
                    .email("tenant@rental.com")
                    .passwordHash(passwordEncoder.encode("Tenant@123456"))
                    .firstName("John")
                    .lastName("Doe")
                    .phoneNumber("+1555987654")
                    .role(RoleType.TENANT)
                    .status(UserStatus.ACTIVE)
                    .build();
            userRepository.save(tenant);
            log.info("Demo tenant initialized successfully.");
        }
    }
}
