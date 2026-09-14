package com.rental.dto.rental;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalRequestCreateDto {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    @NotNull(message = "Proposed start date is required")
    @FutureOrPresent(message = "Proposed start date must be today or in the future")
    private LocalDate proposedStartDate;

    @NotNull(message = "Proposed end date is required")
    private LocalDate proposedEndDate;

    private String tenantNotes;
}
