package com.rental.dto.maintenance;

import com.rental.entity.enums.MaintenancePriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceTicketCreateDto {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    @NotBlank(message = "Ticket title is required")
    @Size(max = 200, message = "Title cannot exceed 200 characters")
    private String title;

    @NotBlank(message = "Detailed description is required")
    private String description;

    @NotNull(message = "Priority level is required")
    private MaintenancePriority priority;
}
