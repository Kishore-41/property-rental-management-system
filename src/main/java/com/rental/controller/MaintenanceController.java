package com.rental.controller;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.maintenance.MaintenanceStatusUpdateDto;
import com.rental.dto.maintenance.MaintenanceTicketCreateDto;
import com.rental.dto.maintenance.MaintenanceTicketResponseDto;
import com.rental.service.MaintenanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/maintenance")
@RequiredArgsConstructor
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<MaintenanceTicketResponseDto> createTicket(
            @Valid @RequestBody MaintenanceTicketCreateDto dto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        MaintenanceTicketResponseDto response = maintenanceService.createTicket(dto, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-tickets")
    @PreAuthorize("hasAnyRole('TENANT', 'ADMIN')")
    public ResponseEntity<PagedResponse<MaintenanceTicketResponseDto>> getMyTickets(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        PagedResponse<MaintenanceTicketResponseDto> response = isAdmin
                ? maintenanceService.getAllTickets(page, size)
                : maintenanceService.getMyTickets(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/property/{propertyId}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PagedResponse<MaintenanceTicketResponseDto>> getTicketsForProperty(
            @PathVariable Long propertyId,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        PagedResponse<MaintenanceTicketResponseDto> response = maintenanceService.getTicketsForProperty(
                propertyId, userDetails.getUsername(), isAdmin, page, size
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/owner-tickets")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PagedResponse<MaintenanceTicketResponseDto>> getTicketsForOwner(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        PagedResponse<MaintenanceTicketResponseDto> response = maintenanceService.getTicketsForOwner(
                userDetails.getUsername(), page, size
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER', 'ADMIN')")
    public ResponseEntity<MaintenanceTicketResponseDto> getTicketById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        MaintenanceTicketResponseDto response = maintenanceService.getTicketById(id, userDetails.getUsername(), isAdmin);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER', 'ADMIN')")
    public ResponseEntity<MaintenanceTicketResponseDto> updateTicketStatus(
            @PathVariable Long id,
            @Valid @RequestBody MaintenanceStatusUpdateDto dto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        MaintenanceTicketResponseDto response = maintenanceService.updateTicketStatus(
                id, dto, userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.ok(response);
    }
}
