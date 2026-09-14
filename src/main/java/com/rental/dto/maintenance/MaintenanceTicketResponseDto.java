package com.rental.dto.maintenance;

import com.rental.dto.rental.RentalPropertySummaryDto;
import com.rental.dto.user.UserSummaryDto;
import com.rental.entity.enums.MaintenancePriority;
import com.rental.entity.enums.MaintenanceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceTicketResponseDto {

    private Long id;
    private RentalPropertySummaryDto property;
    private UserSummaryDto tenant;
    private String title;
    private String description;
    private MaintenancePriority priority;
    private MaintenanceStatus status;
    private String assignedTo;
    private String resolutionDetails;
    private LocalDateTime resolvedAt;
    private LocalDateTime closedAt;
    private Instant createdAt;
    private Instant updatedAt;
}
