package com.rental.service;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.payment.OwnerLedgerSummaryDto;
import com.rental.dto.payment.PaymentCreateRequest;
import com.rental.dto.payment.PaymentResponse;

import java.util.List;

public interface PaymentService {

    PaymentResponse processPayment(PaymentCreateRequest request, String payerEmail);

    PagedResponse<PaymentResponse> getMyPayments(String tenantEmail, int page, int size);

    List<PaymentResponse> getPaymentsForAgreement(Long agreementId, String userEmail, boolean isAdmin);

    OwnerLedgerSummaryDto getOwnerLedger(String ownerEmail, int page, int size);
}
