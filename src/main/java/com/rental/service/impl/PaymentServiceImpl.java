package com.rental.service.impl;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.payment.OwnerLedgerSummaryDto;
import com.rental.dto.payment.PaymentCreateRequest;
import com.rental.dto.payment.PaymentResponse;
import com.rental.entity.Payment;
import com.rental.entity.RentalAgreement;
import com.rental.entity.User;
import com.rental.entity.enums.AgreementStatus;
import com.rental.entity.enums.PaymentStatus;
import com.rental.exception.ResourceNotFoundException;
import com.rental.mapper.PaymentMapper;
import com.rental.repository.PaymentRepository;
import com.rental.repository.RentalAgreementRepository;
import com.rental.repository.UserRepository;
import com.rental.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int DEFAULT_PAGE_SIZE = 10;

    private final PaymentRepository paymentRepository;
    private final RentalAgreementRepository rentalAgreementRepository;
    private final UserRepository userRepository;
    private final PaymentMapper paymentMapper;

    @Override
    @Transactional
    public PaymentResponse processPayment(PaymentCreateRequest request, String payerEmail) {
        User payer = userRepository.findByEmail(payerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + payerEmail));

        RentalAgreement agreement = rentalAgreementRepository.findById(request.getAgreementId())
                .orElseThrow(() -> new ResourceNotFoundException("Rental agreement not found with id: " + request.getAgreementId()));

        if (agreement.getStatus() != AgreementStatus.ACTIVE) {
            throw new IllegalStateException("Payments can only be submitted for ACTIVE rental agreements. Current status: " + agreement.getStatus());
        }

        if (!agreement.getTenant().getId().equals(payer.getId())) {
            throw new AccessDeniedException("You are not authorized to make payments for this lease agreement.");
        }

        String transactionRef = generateTransactionReference();
        LocalDateTime now = LocalDateTime.now();

        Payment payment = Payment.builder()
                .transactionReference(transactionRef)
                .rentalAgreement(agreement)
                .payer(payer)
                .amount(request.getAmount())
                .paymentType(request.getPaymentType())
                .paymentMethod(request.getPaymentMethod())
                .status(PaymentStatus.SUCCESS)
                .dueDate(request.getDueDate() != null ? request.getDueDate() : now)
                .paidAt(now)
                .build();

        Payment saved = paymentRepository.save(payment);
        log.info("Processed payment ref: {} for amount: {} on agreement: {}",
                saved.getTransactionReference(), saved.getAmount(), agreement.getAgreementNumber());

        return paymentMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<PaymentResponse> getMyPayments(String tenantEmail, int page, int size) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + tenantEmail));

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<Payment> paymentPage = paymentRepository.findByPayerIdOrderByCreatedAtDesc(tenant.getId(), pageable);

        return PagedResponse.of(paymentPage.map(paymentMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsForAgreement(Long agreementId, String userEmail, boolean isAdmin) {
        RentalAgreement agreement = rentalAgreementRepository.findById(agreementId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental agreement not found with id: " + agreementId));

        if (!isAdmin) {
            boolean isTenant = agreement.getTenant().getEmail().equalsIgnoreCase(userEmail);
            boolean isOwner = agreement.getProperty().getOwner().getEmail().equalsIgnoreCase(userEmail);

            if (!isTenant && !isOwner) {
                throw new AccessDeniedException("You are not authorized to view the payment ledger for this agreement.");
            }
        }

        return paymentRepository.findByRentalAgreementIdOrderByCreatedAtDesc(agreementId).stream()
                .map(paymentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OwnerLedgerSummaryDto getOwnerLedger(String ownerEmail, int page, int size) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + ownerEmail));

        BigDecimal totalRevenue = paymentRepository.calculateTotalRevenueForOwner(owner.getId(), PaymentStatus.SUCCESS);

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<Payment> paymentPage = paymentRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId(), pageable);

        return OwnerLedgerSummaryDto.builder()
                .totalRevenueCollected(totalRevenue)
                .transactions(PagedResponse.of(paymentPage.map(paymentMapper::toResponse)))
                .build();
    }

    private String generateTransactionReference() {
        String datePrefix = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomSuffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "PAY-" + datePrefix + "-" + randomSuffix;
    }
}
