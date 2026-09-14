package com.rental.service.impl;

import com.rental.dto.rental.RentalAgreementResponseDto;
import com.rental.dto.rental.RentalRequestCreateDto;
import com.rental.dto.rental.RentalRequestResponseDto;
import com.rental.entity.Property;
import com.rental.entity.RentalAgreement;
import com.rental.entity.RentalRequest;
import com.rental.entity.User;
import com.rental.entity.enums.AgreementStatus;
import com.rental.entity.enums.PropertyStatus;
import com.rental.entity.enums.RentalRequestStatus;
import com.rental.entity.enums.RoleType;
import com.rental.exception.InvalidStateTransitionException;
import com.rental.exception.ResourceNotFoundException;
import com.rental.mapper.RentalWorkflowMapper;
import com.rental.repository.PropertyRepository;
import com.rental.repository.RentalAgreementRepository;
import com.rental.repository.RentalRequestRepository;
import com.rental.repository.UserRepository;
import com.rental.service.RentalWorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RentalWorkflowServiceImpl implements RentalWorkflowService {

    private final RentalRequestRepository rentalRequestRepository;
    private final RentalAgreementRepository rentalAgreementRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final RentalWorkflowMapper workflowMapper;

    @Override
    @Transactional
    public RentalRequestResponseDto submitRentalRequest(RentalRequestCreateDto dto, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + tenantEmail));

        if (tenant.getRole() != RoleType.TENANT) {
            throw new AccessDeniedException("Only tenants can submit rental applications.");
        }

        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + dto.getPropertyId()));

        if (property.getStatus() != PropertyStatus.AVAILABLE) {
            throw new IllegalStateException("Property is not available for rental. Current status: " + property.getStatus());
        }

        if (property.getOwner() != null && property.getOwner().getId().equals(tenant.getId())) {
            throw new IllegalArgumentException("You cannot submit a rental application for your own property.");
        }

        if (!dto.getProposedEndDate().isAfter(dto.getProposedStartDate())) {
            throw new IllegalArgumentException("Proposed lease end date must be strictly after the start date.");
        }

        RentalRequest request = RentalRequest.builder()
                .property(property)
                .tenant(tenant)
                .proposedStartDate(dto.getProposedStartDate())
                .proposedEndDate(dto.getProposedEndDate())
                .tenantNotes(dto.getTenantNotes())
                .status(RentalRequestStatus.PENDING)
                .build();

        RentalRequest saved = rentalRequestRepository.save(request);
        log.info("Rental application #{} submitted by tenant: {} for property #{}", saved.getId(), tenantEmail, property.getId());

        return workflowMapper.toRequestResponse(saved);
    }

    @Override
    @Transactional
    public RentalAgreementResponseDto approveRentalRequest(Long requestId, String ownerEmail, boolean isAdmin) {
        RentalRequest request = rentalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental application not found with id: " + requestId));

        Property property = request.getProperty();
        verifyPropertyOwnership(property, ownerEmail, isAdmin);

        if (request.getStatus() != RentalRequestStatus.PENDING) {
            throw new InvalidStateTransitionException("Cannot approve rental application with status: " + request.getStatus());
        }

        if (property.getStatus() != PropertyStatus.AVAILABLE) {
            throw new IllegalStateException("Property is not available for rental. Current status: " + property.getStatus());
        }

        // 1. Transition Request to APPROVED
        request.setStatus(RentalRequestStatus.APPROVED);
        rentalRequestRepository.save(request);

        // 2. Transition Property to RENTED (Triggers Optimistic Lock Version increment)
        property.setStatus(PropertyStatus.RENTED);
        propertyRepository.save(property);

        // 3. Generate Unique Agreement Number
        String agreementNumber = generateAgreementNumber();

        // 4. Materialize Rental Agreement
        RentalAgreement agreement = RentalAgreement.builder()
                .agreementNumber(agreementNumber)
                .property(property)
                .tenant(request.getTenant())
                .rentalRequest(request)
                .startDate(request.getProposedStartDate())
                .endDate(request.getProposedEndDate())
                .monthlyRent(property.getMonthlyRent())
                .securityDeposit(property.getSecurityDeposit())
                .status(AgreementStatus.ACTIVE)
                .build();

        RentalAgreement savedAgreement = rentalAgreementRepository.save(agreement);
        log.info("Rental agreement #{} created for property #{} and tenant #{}",
                savedAgreement.getAgreementNumber(), property.getId(), request.getTenant().getId());

        // 5. Rival Application Sweep: Auto-reject all other PENDING applications for this property
        List<RentalRequest> rivalRequests = rentalRequestRepository.findByPropertyIdAndStatus(property.getId(), RentalRequestStatus.PENDING);
        for (RentalRequest rival : rivalRequests) {
            if (!rival.getId().equals(request.getId())) {
                rival.setStatus(RentalRequestStatus.REJECTED);
                String note = "[System Notice]: Automatically closed because property was leased under agreement " + agreementNumber;
                rival.setTenantNotes(rival.getTenantNotes() != null ? rival.getTenantNotes() + " | " + note : note);
            }
        }
        rentalRequestRepository.saveAll(rivalRequests);
        log.info("Auto-closed {} rival pending applications for property #{}", rivalRequests.size() - 1, property.getId());

        return workflowMapper.toAgreementResponse(savedAgreement);
    }

    @Override
    @Transactional
    public RentalRequestResponseDto rejectRentalRequest(Long requestId, String ownerEmail, boolean isAdmin) {
        RentalRequest request = rentalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental application not found with id: " + requestId));

        verifyPropertyOwnership(request.getProperty(), ownerEmail, isAdmin);

        if (request.getStatus() != RentalRequestStatus.PENDING) {
            throw new InvalidStateTransitionException("Cannot reject rental application with status: " + request.getStatus());
        }

        request.setStatus(RentalRequestStatus.REJECTED);
        RentalRequest updated = rentalRequestRepository.save(request);
        log.info("Rental application #{} rejected by user: {}", requestId, ownerEmail);

        return workflowMapper.toRequestResponse(updated);
    }

    @Override
    @Transactional
    public RentalRequestResponseDto cancelRentalRequest(Long requestId, String tenantEmail) {
        RentalRequest request = rentalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental application not found with id: " + requestId));

        if (!request.getTenant().getEmail().equalsIgnoreCase(tenantEmail)) {
            throw new AccessDeniedException("You can only cancel your own rental applications.");
        }

        if (request.getStatus() != RentalRequestStatus.PENDING) {
            throw new InvalidStateTransitionException("Cannot cancel rental application that is already " + request.getStatus());
        }

        request.setStatus(RentalRequestStatus.CANCELLED);
        RentalRequest updated = rentalRequestRepository.save(request);
        log.info("Rental application #{} cancelled by tenant: {}", requestId, tenantEmail);

        return workflowMapper.toRequestResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRequestResponseDto> getMyRentalRequests(String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + tenantEmail));

        return rentalRequestRepository.findByTenantIdOrderByCreatedAtDesc(tenant.getId()).stream()
                .map(workflowMapper::toRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRequestResponseDto> getRequestsForProperty(Long propertyId, String ownerEmail, boolean isAdmin) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        verifyPropertyOwnership(property, ownerEmail, isAdmin);

        return rentalRequestRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId).stream()
                .map(workflowMapper::toRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalAgreementResponseDto> getAgreementsForUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        List<RentalAgreement> agreements;
        if (user.getRole() == RoleType.ADMIN) {
            agreements = rentalAgreementRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        } else if (user.getRole() == RoleType.OWNER) {
            agreements = rentalAgreementRepository.findByOwnerIdOrderByCreatedAtDesc(user.getId());
        } else {
            agreements = rentalAgreementRepository.findByTenantIdOrderByCreatedAtDesc(user.getId());
        }

        return agreements.stream()
                .map(workflowMapper::toAgreementResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RentalAgreementResponseDto getAgreementById(Long agreementId, String userEmail, boolean isAdmin) {
        RentalAgreement agreement = rentalAgreementRepository.findById(agreementId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental agreement not found with id: " + agreementId));

        if (!isAdmin) {
            boolean isTenant = agreement.getTenant().getEmail().equalsIgnoreCase(userEmail);
            boolean isOwner = agreement.getProperty().getOwner().getEmail().equalsIgnoreCase(userEmail);

            if (!isTenant && !isOwner) {
                throw new AccessDeniedException("You are not authorized to view this rental agreement.");
            }
        }

        return workflowMapper.toAgreementResponse(agreement);
    }

    @Override
    @Transactional
    public RentalAgreementResponseDto terminateAgreement(Long agreementId, String reason, String requesterEmail, boolean isAdmin) {
        RentalAgreement agreement = rentalAgreementRepository.findById(agreementId)
                .orElseThrow(() -> new ResourceNotFoundException("Rental agreement not found with id: " + agreementId));

        verifyPropertyOwnership(agreement.getProperty(), requesterEmail, isAdmin);

        if (agreement.getStatus() != AgreementStatus.ACTIVE) {
            throw new InvalidStateTransitionException("Cannot terminate agreement with status: " + agreement.getStatus());
        }

        // 1. Terminate agreement
        agreement.setStatus(AgreementStatus.TERMINATED);
        RentalAgreement updatedAgreement = rentalAgreementRepository.save(agreement);

        // 2. Reset property to AVAILABLE
        Property property = agreement.getProperty();
        property.setStatus(PropertyStatus.AVAILABLE);
        propertyRepository.save(property);

        log.info("Rental agreement #{} terminated by user: {}. Reason: {}",
                agreement.getAgreementNumber(), requesterEmail, reason);

        return workflowMapper.toAgreementResponse(updatedAgreement);
    }

    private void verifyPropertyOwnership(Property property, String userEmail, boolean isAdmin) {
        if (isAdmin) {
            return;
        }
        if (property.getOwner() == null || !property.getOwner().getEmail().equalsIgnoreCase(userEmail)) {
            throw new AccessDeniedException("You do not have permission to manage applications for this property.");
        }
    }

    private String generateAgreementNumber() {
        String datePrefix = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        String randomSuffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "AGR-" + datePrefix + "-" + randomSuffix;
    }
}
