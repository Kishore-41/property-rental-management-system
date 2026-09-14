package com.rental.mapper;

import com.rental.dto.maintenance.MaintenanceTicketCreateDto;
import com.rental.dto.maintenance.MaintenanceTicketResponseDto;
import com.rental.entity.MaintenanceTicket;
import com.rental.entity.Property;
import com.rental.entity.User;
import com.rental.entity.enums.MaintenanceStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MaintenanceMapper {

    private final UserMapper userMapper;
    private final RentalWorkflowMapper rentalWorkflowMapper;

    public MaintenanceTicketResponseDto toResponse(MaintenanceTicket ticket) {
        if (ticket == null) {
            return null;
        }

        return MaintenanceTicketResponseDto.builder()
                .id(ticket.getId())
                .property(rentalWorkflowMapper.toPropertySummary(ticket.getProperty()))
                .tenant(userMapper.toSummaryDto(ticket.getTenant()))
                .title(ticket.getTitle())
                .description(ticket.getDescription())
                .priority(ticket.getPriority())
                .status(ticket.getStatus())
                .assignedTo(ticket.getAssignedTo())
                .resolutionDetails(ticket.getResolutionDetails())
                .resolvedAt(ticket.getResolvedAt())
                .closedAt(ticket.getClosedAt())
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .build();
    }

    public MaintenanceTicket toEntity(MaintenanceTicketCreateDto dto, Property property, User tenant) {
        if (dto == null) {
            return null;
        }

        return MaintenanceTicket.builder()
                .property(property)
                .tenant(tenant)
                .title(dto.getTitle().trim())
                .description(dto.getDescription().trim())
                .priority(dto.getPriority())
                .status(MaintenanceStatus.OPEN)
                .build();
    }
}
