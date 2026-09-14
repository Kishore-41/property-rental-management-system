package com.rental.dto.payment;

import com.rental.dto.rental.RentalPropertySummaryDto;
import com.rental.dto.user.UserSummaryDto;
import com.rental.entity.enums.PaymentMethod;
import com.rental.entity.enums.PaymentStatus;
import com.rental.entity.enums.PaymentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {

    private Long id;
    private String transactionReference;
    private Long agreementId;
    private String agreementNumber;
    private RentalPropertySummaryDto property;
    private UserSummaryDto payer;
    private BigDecimal amount;
    private PaymentType paymentType;
    private PaymentMethod paymentMethod;
    private PaymentStatus status;
    private LocalDateTime dueDate;
    private LocalDateTime paidAt;
    private Instant createdAt;
}
