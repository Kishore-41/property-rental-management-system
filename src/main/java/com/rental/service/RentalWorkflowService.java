package com.rental.service;

import com.rental.dto.rental.RentalAgreementResponseDto;
import com.rental.dto.rental.RentalRequestCreateDto;
import com.rental.dto.rental.RentalRequestResponseDto;

import java.util.List;

public interface RentalWorkflowService {

    RentalRequestResponseDto submitRentalRequest(RentalRequestCreateDto dto, String tenantEmail);

    RentalAgreementResponseDto approveRentalRequest(Long requestId, String ownerEmail, boolean isAdmin);

    RentalRequestResponseDto rejectRentalRequest(Long requestId, String ownerEmail, boolean isAdmin);

    RentalRequestResponseDto cancelRentalRequest(Long requestId, String tenantEmail);

    List<RentalRequestResponseDto> getMyRentalRequests(String tenantEmail);

    List<RentalRequestResponseDto> getRequestsForProperty(Long propertyId, String ownerEmail, boolean isAdmin);

    List<RentalAgreementResponseDto> getAgreementsForUser(String userEmail);

    RentalAgreementResponseDto getAgreementById(Long agreementId, String userEmail, boolean isAdmin);

    RentalAgreementResponseDto terminateAgreement(Long agreementId, String reason, String requesterEmail, boolean isAdmin);
}
