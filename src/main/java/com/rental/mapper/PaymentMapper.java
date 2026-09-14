package com.rental.mapper;

import com.rental.dto.payment.PaymentResponse;
import com.rental.dto.rental.RentalPropertySummaryDto;
import com.rental.entity.Payment;
import com.rental.entity.RentalAgreement;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PaymentMapper {

    private final UserMapper userMapper;
    private final RentalWorkflowMapper rentalWorkflowMapper;

    public PaymentResponse toResponse(Payment payment) {
        if (payment == null) {
            return null;
        }

        RentalAgreement agreement = payment.getRentalAgreement();
        RentalPropertySummaryDto propertySummary = (agreement != null && agreement.getProperty() != null)
                ? rentalWorkflowMapper.toPropertySummary(agreement.getProperty())
                : null;

        return PaymentResponse.builder()
                .id(payment.getId())
                .transactionReference(payment.getTransactionReference())
                .agreementId(agreement != null ? agreement.getId() : null)
                .agreementNumber(agreement != null ? agreement.getAgreementNumber() : null)
                .property(propertySummary)
                .payer(userMapper.toSummaryDto(payment.getPayer()))
                .amount(payment.getAmount())
                .paymentType(payment.getPaymentType())
                .paymentMethod(payment.getPaymentMethod())
                .status(payment.getStatus())
                .dueDate(payment.getDueDate())
                .paidAt(payment.getPaidAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
