package com.rental.controller;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.payment.OwnerLedgerSummaryDto;
import com.rental.dto.payment.PaymentCreateRequest;
import com.rental.dto.payment.PaymentResponse;
import com.rental.service.PaymentService;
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
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<PaymentResponse> submitPayment(
            @Valid @RequestBody PaymentCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        PaymentResponse response = paymentService.processPayment(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my-payments")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<PagedResponse<PaymentResponse>> getMyPayments(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        PagedResponse<PaymentResponse> payments = paymentService.getMyPayments(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/agreement/{agreementId}")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER', 'ADMIN')")
    public ResponseEntity<List<PaymentResponse>> getAgreementPayments(
            @PathVariable Long agreementId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<PaymentResponse> payments = paymentService.getPaymentsForAgreement(
                agreementId, userDetails.getUsername(), isAdmin
        );
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/owner-ledger")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<OwnerLedgerSummaryDto> getOwnerLedger(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        OwnerLedgerSummaryDto summary = paymentService.getOwnerLedger(userDetails.getUsername(), page, size);
        return ResponseEntity.ok(summary);
    }
}
