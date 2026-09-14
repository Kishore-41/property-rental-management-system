package com.rental.dto.rental;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalPropertySummaryDto {
    private Long id;
    private String title;
    private String addressLine1;
    private String city;
    private String state;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
}
