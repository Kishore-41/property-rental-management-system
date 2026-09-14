package com.rental.dto.rental;

import com.rental.dto.user.UserSummaryDto;
import com.rental.entity.enums.RentalRequestStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalRequestResponseDto {

    private Long id;
    private RentalPropertySummaryDto property;
    private UserSummaryDto tenant;
    private LocalDate proposedStartDate;
    private LocalDate proposedEndDate;
    private String tenantNotes;
    private RentalRequestStatus status;
    private Instant createdAt;
    private Instant updatedAt;
}
