package com.rental.dto.property;

import com.rental.entity.enums.PropertyStatus;
import com.rental.entity.enums.PropertyType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyResponse {

    private Long id;
    private String title;
    private String description;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private Integer bedrooms;
    private Integer bathrooms;
    private PropertyType propertyType;
    private PropertyStatus status;
    private PropertyOwnerSummaryDto owner;
    private Instant createdAt;
    private Instant updatedAt;
}
