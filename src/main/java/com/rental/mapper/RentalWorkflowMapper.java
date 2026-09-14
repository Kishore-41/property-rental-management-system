package com.rental.mapper;

import com.rental.dto.rental.RentalAgreementResponseDto;
import com.rental.dto.rental.RentalPropertySummaryDto;
import com.rental.dto.rental.RentalRequestResponseDto;
import com.rental.entity.Property;
import com.rental.entity.RentalAgreement;
import com.rental.entity.RentalRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RentalWorkflowMapper {

    private final UserMapper userMapper;

    public RentalPropertySummaryDto toPropertySummary(Property property) {
        if (property == null) {
            return null;
        }
        return RentalPropertySummaryDto.builder()
                .id(property.getId())
                .title(property.getTitle())
                .addressLine1(property.getAddressLine1())
                .city(property.getCity())
                .state(property.getState())
                .monthlyRent(property.getMonthlyRent())
                .securityDeposit(property.getSecurityDeposit())
                .build();
    }

    public RentalRequestResponseDto toRequestResponse(RentalRequest request) {
        if (request == null) {
            return null;
        }
        return RentalRequestResponseDto.builder()
                .id(request.getId())
                .property(toPropertySummary(request.getProperty()))
                .tenant(userMapper.toSummaryDto(request.getTenant()))
                .proposedStartDate(request.getProposedStartDate())
                .proposedEndDate(request.getProposedEndDate())
                .tenantNotes(request.getTenantNotes())
                .status(request.getStatus())
                .createdAt(request.getCreatedAt())
                .updatedAt(request.getUpdatedAt())
                .build();
    }

    public RentalAgreementResponseDto toAgreementResponse(RentalAgreement agreement) {
        if (agreement == null) {
            return null;
        }
        return RentalAgreementResponseDto.builder()
                .id(agreement.getId())
                .agreementNumber(agreement.getAgreementNumber())
                .rentalRequestId(agreement.getRentalRequest() != null ? agreement.getRentalRequest().getId() : null)
                .property(toPropertySummary(agreement.getProperty()))
                .tenant(userMapper.toSummaryDto(agreement.getTenant()))
                .startDate(agreement.getStartDate())
                .endDate(agreement.getEndDate())
                .monthlyRent(agreement.getMonthlyRent())
                .securityDeposit(agreement.getSecurityDeposit())
                .status(agreement.getStatus())
                .createdAt(agreement.getCreatedAt())
                .updatedAt(agreement.getUpdatedAt())
                .build();
    }
}
