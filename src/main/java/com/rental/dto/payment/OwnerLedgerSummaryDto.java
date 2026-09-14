package com.rental.dto.payment;

import com.rental.dto.common.PagedResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OwnerLedgerSummaryDto {

    private BigDecimal totalRevenueCollected;
    private PagedResponse<PaymentResponse> transactions;
}
