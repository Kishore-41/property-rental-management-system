package com.rental.controller;

import com.rental.dto.rental.RentalAgreementResponseDto;
import com.rental.dto.rental.RentalRequestCreateDto;
import com.rental.dto.rental.RentalRequestResponseDto;
import com.rental.service.RentalWorkflowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rental-requests")
@RequiredArgsConstructor
public class RentalRequestController {

    private final RentalWorkflowService rentalWorkflowService;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<RentalRequestResponseDto> submitRentalRequest(
            @Valid @RequestBody RentalRequestCreateDto dto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        RentalRequestResponseDto response = rentalWorkflowService.submitRentalRequest(dto, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<List<RentalRequestResponseDto>> getMyRequests(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<RentalRequestResponseDto> requests = rentalWorkflowService.getMyRentalRequests(userDetails.getUsername());
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/property/{propertyId}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<List<RentalRequestResponseDto>> getRequestsForProperty(
            @PathVariable Long propertyId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<RentalRequestResponseDto> requests = rentalWorkflowService.getRequestsForProperty(
                propertyId, userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.ok(requests);
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<RentalAgreementResponseDto> approveRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        RentalAgreementResponseDto agreement = rentalWorkflowService.approveRentalRequest(
                id, userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(agreement);
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<RentalRequestResponseDto> rejectRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        RentalRequestResponseDto response = rentalWorkflowService.rejectRentalRequest(
                id, userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<RentalRequestResponseDto> cancelRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        RentalRequestResponseDto response = rentalWorkflowService.cancelRentalRequest(
                id, userDetails.getUsername()
        );
        return ResponseEntity.ok(response);
    }
}
