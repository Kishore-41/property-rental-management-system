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
                    .phoneNumber("+91 90000 00000")
                    .role(RoleType.ADMIN)
                    .status(UserStatus.ACTIVE)
                    .build();
            userRepository.save(admin);
            log.info("Default administrator initialized successfully.");
        }
    }

    private void bootstrapDemoOwnerAndProperties() {
        if (!userRepository.existsByEmail("owner@rental.com")) {
            log.info("Bootstrapping verified owner and Madurai residential listings");
            User owner = User.builder()
                    .email("owner@rental.com")
                    .passwordHash(passwordEncoder.encode("Owner@123456"))
                    .firstName("Ramesh")
                    .lastName("Sundaram")
                    .phoneNumber("+91 98401 23456")
                    .role(RoleType.OWNER)
                    .status(UserStatus.ACTIVE)
                    .build();
            User savedOwner = userRepository.save(owner);

            Property p1 = Property.builder()
                    .owner(savedOwner)
                    .title("2 BHK Spacious Flat in KK Nagar")
                    .description("Prime residential locality, east-facing semi-furnished apartment with covered car parking, 24/7 Cauvery & borewell water supply, and lift access.")
                    .addressLine1("Plot No. 42, 80 Feet Road")
                    .addressLine2("Opposite Aavin Park, KK Nagar")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625020")
                    .monthlyRent(new BigDecimal("16500.00"))
                    .securityDeposit(new BigDecimal("60000.00"))
                    .bedrooms(2)
                    .bathrooms(2)
                    .propertyType(PropertyType.APARTMENT)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p2 = Property.builder()
                    .owner(savedOwner)
                    .title("3 BHK Luxury Villa near Anna Nagar")
                    .description("Independent duplex villa inside a peaceful gated community. Includes modular kitchen, private rooftop terrace, garden area, and power backup.")
                    .addressLine1("14 Kuruvikaran Salai")
                    .addressLine2("Near Apollo Hospital, Anna Nagar")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625020")
                    .monthlyRent(new BigDecimal("26000.00"))
                    .securityDeposit(new BigDecimal("100000.00"))
                    .bedrooms(3)
                    .bathrooms(3)
                    .propertyType(PropertyType.VILLA)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p3 = Property.builder()
                    .owner(savedOwner)
                    .title("1 BHK Independent House in SS Colony")
                    .description("Well-ventilated ground floor home suitable for bachelors or small families. Close to bypass road, supermarkets, and bus terminal.")
                    .addressLine1("7 North Cross Street")
                    .addressLine2("SS Colony")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625016")
                    .monthlyRent(new BigDecimal("9500.00"))
                    .securityDeposit(new BigDecimal("35000.00"))
                    .bedrooms(1)
                    .bathrooms(1)
                    .propertyType(PropertyType.HOUSE)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            propertyRepository.save(p1);
            propertyRepository.save(p2);
            propertyRepository.save(p3);
            log.info("Madurai demo properties initialized successfully.");
        }
    }

    private void bootstrapDemoTenant() {
        if (!userRepository.existsByEmail("tenant@rental.com")) {
            log.info("Bootstrapping tenant user: tenant@rental.com");
            User tenant = User.builder()
                    .email("tenant@rental.com")
                    .passwordHash(passwordEncoder.encode("Tenant@123456"))
                    .firstName("Karthik")
                    .lastName("Raja")
                    .phoneNumber("+91 98840 98765")
                    .role(RoleType.TENANT)
                    .status(UserStatus.ACTIVE)
                    .build();
            userRepository.save(tenant);
            log.info("Default tenant initialized successfully.");
        }
    }
}
