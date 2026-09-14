package com.rental.dto.maintenance;

import com.rental.entity.enums.MaintenanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceStatusUpdateDto {

    @NotNull(message = "Target status is required")
    private MaintenanceStatus status;

    private String assignedTo;

    private String resolutionDetails;
}
