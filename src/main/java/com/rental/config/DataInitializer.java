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
        User owner;
        if (!userRepository.existsByEmail("owner@rental.com")) {
            log.info("Bootstrapping verified owner: owner@rental.com");
            owner = User.builder()
                    .email("owner@rental.com")
                    .passwordHash(passwordEncoder.encode("Owner@123456"))
                    .firstName("Ramesh")
                    .lastName("Sundaram")
                    .phoneNumber("+91 98401 23456")
                    .role(RoleType.OWNER)
                    .status(UserStatus.ACTIVE)
                    .build();
            owner = userRepository.save(owner);
        } else {
            owner = userRepository.findByEmail("owner@rental.com").orElseThrow();
        }

        // Check if database contains old seed records or fewer than 6 properties
        if (propertyRepository.count() < 6) {
            log.info("Current properties count ({}). Clearing legacy properties and seeding 6 prominent Madurai listings...", propertyRepository.count());
            propertyRepository.deleteAll();

            Property p1 = Property.builder()
                    .owner(owner)
                    .title("2 BHK Premium Flat in KK Nagar")
                    .description("1150 sq.ft, Prime residential locality, east-facing semi-furnished apartment with covered car parking, 24/7 Cauvery & borewell water supply, and lift access.")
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
                    .owner(owner)
                    .title("3 BHK Independent Luxury Villa in Anna Nagar")
                    .description("2200 sq.ft, Independent duplex villa inside a peaceful gated community. Includes modular kitchen, private rooftop terrace, garden area, and power backup.")
                    .addressLine1("14 Kuruvikaran Salai")
                    .addressLine2("Near Apollo Hospital, Anna Nagar")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625020")
                    .monthlyRent(new BigDecimal("28000.00"))
                    .securityDeposit(new BigDecimal("120000.00"))
                    .bedrooms(3)
                    .bathrooms(3)
                    .propertyType(PropertyType.VILLA)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p3 = Property.builder()
                    .owner(owner)
                    .title("1 BHK Budget Apartment in SS Colony")
                    .description("650 sq.ft, Well-ventilated ground floor home suitable for bachelors or small families. Close to bypass road, supermarkets, and bus terminal.")
                    .addressLine1("7 North Cross Street")
                    .addressLine2("SS Colony")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625016")
                    .monthlyRent(new BigDecimal("9500.00"))
                    .securityDeposit(new BigDecimal("35000.00"))
                    .bedrooms(1)
                    .bathrooms(1)
                    .propertyType(PropertyType.APARTMENT)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p4 = Property.builder()
                    .owner(owner)
                    .title("3 BHK Gated Community House on Bye Pass Road")
                    .description("1800 sq.ft, Contemporary independent family home with spacious balconies, 24/7 security, dedicated two-car port, and solar water heater.")
                    .addressLine1("88 Bye Pass Road")
                    .addressLine2("Near Guru Theatre, Bye Pass Road")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625010")
                    .monthlyRent(new BigDecimal("24000.00"))
                    .securityDeposit(new BigDecimal("100000.00"))
                    .bedrooms(3)
                    .bathrooms(3)
                    .propertyType(PropertyType.HOUSE)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p5 = Property.builder()
                    .owner(owner)
                    .title("2 BHK Furnished Flat near Mattuthavani")
                    .description("1250 sq.ft, Fully furnished luxury apartment with air conditioning, sofa set, modular wardrobes, and high-speed internet readiness. 5 mins from Integrated Bus Terminus.")
                    .addressLine1("204 Lake View Residency")
                    .addressLine2("Near Mattuthavani Bus Stand")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625007")
                    .monthlyRent(new BigDecimal("18000.00"))
                    .securityDeposit(new BigDecimal("70000.00"))
                    .bedrooms(2)
                    .bathrooms(2)
                    .propertyType(PropertyType.APARTMENT)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            Property p6 = Property.builder()
                    .owner(owner)
                    .title("Studio Penthouse near Meenakshi Amman Temple")
                    .description("550 sq.ft, Scenic terrace studio penthouse with panoramic view of the heritage temple towers. Ideal for working professionals, artists, or boutique living.")
                    .addressLine1("12 West Tower Street")
                    .addressLine2("Simmakkal")
                    .city("Madurai")
                    .state("Tamil Nadu")
                    .postalCode("625001")
                    .monthlyRent(new BigDecimal("12000.00"))
                    .securityDeposit(new BigDecimal("40000.00"))
                    .bedrooms(1)
                    .bathrooms(1)
                    .propertyType(PropertyType.STUDIO)
                    .status(PropertyStatus.AVAILABLE)
                    .build();

            propertyRepository.save(p1);
            propertyRepository.save(p2);
            propertyRepository.save(p3);
            propertyRepository.save(p4);
            propertyRepository.save(p5);
            propertyRepository.save(p6);
            log.info("Successfully seeded 6 prominent Madurai properties into rental_db.");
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
