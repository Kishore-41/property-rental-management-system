package com.rental.controller;

import com.rental.dto.rental.AgreementTerminationRequestDto;
import com.rental.dto.rental.RentalAgreementResponseDto;
import com.rental.service.RentalWorkflowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/agreements")
@RequiredArgsConstructor
public class RentalAgreementController {

    private final RentalWorkflowService rentalWorkflowService;

    @GetMapping
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER', 'ADMIN')")
    public ResponseEntity<List<RentalAgreementResponseDto>> getMyAgreements(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<RentalAgreementResponseDto> agreements = rentalWorkflowService.getAgreementsForUser(userDetails.getUsername());
        return ResponseEntity.ok(agreements);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER', 'ADMIN')")
    public ResponseEntity<RentalAgreementResponseDto> getAgreementById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        RentalAgreementResponseDto agreement = rentalWorkflowService.getAgreementById(id, userDetails.getUsername(), isAdmin);
        return ResponseEntity.ok(agreement);
    }

    @PostMapping("/{id}/terminate")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<RentalAgreementResponseDto> terminateAgreement(
            @PathVariable Long id,
            @Valid @RequestBody AgreementTerminationRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        RentalAgreementResponseDto terminated = rentalWorkflowService.terminateAgreement(
                id, request.getReason(), userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.ok(terminated);
    }
}
