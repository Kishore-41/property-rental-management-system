package com.rental.service;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.maintenance.MaintenanceStatusUpdateDto;
import com.rental.dto.maintenance.MaintenanceTicketCreateDto;
import com.rental.dto.maintenance.MaintenanceTicketResponseDto;

public interface MaintenanceService {

    MaintenanceTicketResponseDto createTicket(MaintenanceTicketCreateDto dto, String tenantEmail);

    PagedResponse<MaintenanceTicketResponseDto> getAllTickets(int page, int size);

    PagedResponse<MaintenanceTicketResponseDto> getMyTickets(String tenantEmail, int page, int size);

    PagedResponse<MaintenanceTicketResponseDto> getTicketsForProperty(Long propertyId, String userEmail, boolean isAdmin, int page, int size);

    PagedResponse<MaintenanceTicketResponseDto> getTicketsForOwner(String ownerEmail, int page, int size);

    MaintenanceTicketResponseDto getTicketById(Long ticketId, String userEmail, boolean isAdmin);

    MaintenanceTicketResponseDto updateTicketStatus(Long ticketId, MaintenanceStatusUpdateDto dto, String userEmail, boolean isAdmin);
}
