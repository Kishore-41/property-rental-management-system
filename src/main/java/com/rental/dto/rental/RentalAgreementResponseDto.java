package com.rental.dto.rental;

import com.rental.dto.user.UserSummaryDto;
import com.rental.entity.enums.AgreementStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalAgreementResponseDto {

    private Long id;
    private String agreementNumber;
    private Long rentalRequestId;
    private RentalPropertySummaryDto property;
    private UserSummaryDto tenant;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private AgreementStatus status;
    private Instant createdAt;
    private Instant updatedAt;
}
