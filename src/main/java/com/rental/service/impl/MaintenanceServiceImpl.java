package com.rental.service.impl;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.maintenance.MaintenanceStatusUpdateDto;
import com.rental.dto.maintenance.MaintenanceTicketCreateDto;
import com.rental.dto.maintenance.MaintenanceTicketResponseDto;
import com.rental.entity.MaintenanceTicket;
import com.rental.entity.Property;
import com.rental.entity.User;
import com.rental.entity.enums.AgreementStatus;
import com.rental.entity.enums.MaintenanceStatus;
import com.rental.entity.enums.RoleType;
import com.rental.exception.InvalidStateTransitionException;
import com.rental.exception.ResourceNotFoundException;
import com.rental.mapper.MaintenanceMapper;
import com.rental.repository.MaintenanceTicketRepository;
import com.rental.repository.PropertyRepository;
import com.rental.repository.RentalAgreementRepository;
import com.rental.repository.UserRepository;
import com.rental.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class MaintenanceServiceImpl implements MaintenanceService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int DEFAULT_PAGE_SIZE = 10;

    private final MaintenanceTicketRepository maintenanceTicketRepository;
    private final PropertyRepository propertyRepository;
    private final RentalAgreementRepository rentalAgreementRepository;
    private final UserRepository userRepository;
    private final MaintenanceMapper maintenanceMapper;

    @Override
    @Transactional
    public MaintenanceTicketResponseDto createTicket(MaintenanceTicketCreateDto dto, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + tenantEmail));

        if (tenant.getRole() != RoleType.TENANT) {
            throw new AccessDeniedException("Only tenants can submit maintenance requests.");
        }

        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + dto.getPropertyId()));

        // Invariant: Tenant must have an ACTIVE rental agreement on this property
        boolean hasActiveLease = rentalAgreementRepository.existsByPropertyIdAndTenantIdAndStatus(
                property.getId(), tenant.getId(), AgreementStatus.ACTIVE
        );

        if (!hasActiveLease) {
            throw new IllegalStateException("Cannot submit maintenance ticket: Tenant does not possess an ACTIVE lease agreement for this property.");
        }

        MaintenanceTicket ticket = maintenanceMapper.toEntity(dto, property, tenant);
        MaintenanceTicket saved = maintenanceTicketRepository.save(ticket);
        log.info("Created maintenance ticket #{} for property #{} by tenant: {}", saved.getId(), property.getId(), tenantEmail);

        return maintenanceMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<MaintenanceTicketResponseDto> getAllTickets(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<MaintenanceTicket> ticketPage = maintenanceTicketRepository.findAll(pageable);
        return PagedResponse.of(ticketPage.map(maintenanceMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<MaintenanceTicketResponseDto> getMyTickets(String tenantEmail, int page, int size) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + tenantEmail));

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<MaintenanceTicket> ticketPage = maintenanceTicketRepository.findByTenantIdOrderByCreatedAtDesc(tenant.getId(), pageable);

        return PagedResponse.of(ticketPage.map(maintenanceMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<MaintenanceTicketResponseDto> getTicketsForProperty(Long propertyId, String userEmail, boolean isAdmin, int page, int size) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        if (!isAdmin && (property.getOwner() == null || !property.getOwner().getEmail().equalsIgnoreCase(userEmail))) {
            throw new AccessDeniedException("You do not have permission to view maintenance tickets for this property.");
        }

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<MaintenanceTicket> ticketPage = maintenanceTicketRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId, pageable);

        return PagedResponse.of(ticketPage.map(maintenanceMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<MaintenanceTicketResponseDto> getTicketsForOwner(String ownerEmail, int page, int size) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + ownerEmail));

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        Page<MaintenanceTicket> ticketPage = maintenanceTicketRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId(), pageable);

        return PagedResponse.of(ticketPage.map(maintenanceMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public MaintenanceTicketResponseDto getTicketById(Long ticketId, String userEmail, boolean isAdmin) {
        MaintenanceTicket ticket = maintenanceTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance ticket not found with id: " + ticketId));

        if (!isAdmin) {
            boolean isTenant = ticket.getTenant().getEmail().equalsIgnoreCase(userEmail);
            boolean isOwner = ticket.getProperty().getOwner().getEmail().equalsIgnoreCase(userEmail);

            if (!isTenant && !isOwner) {
                throw new AccessDeniedException("You are not authorized to view this maintenance ticket.");
            }
        }

        return maintenanceMapper.toResponse(ticket);
    }

    @Override
    @Transactional
    public MaintenanceTicketResponseDto updateTicketStatus(Long ticketId, MaintenanceStatusUpdateDto dto, String userEmail, boolean isAdmin) {
        MaintenanceTicket ticket = maintenanceTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance ticket not found with id: " + ticketId));

        boolean isTenant = ticket.getTenant().getEmail().equalsIgnoreCase(userEmail);
        boolean isOwner = ticket.getProperty().getOwner().getEmail().equalsIgnoreCase(userEmail);

        if (!isAdmin && !isTenant && !isOwner) {
            throw new AccessDeniedException("You are not authorized to modify this maintenance ticket.");
        }

        MaintenanceStatus currentStatus = ticket.getStatus();
        MaintenanceStatus targetStatus = dto.getStatus();

        if (currentStatus == targetStatus) {
            return maintenanceMapper.toResponse(ticket);
        }

        if (currentStatus == MaintenanceStatus.CLOSED) {
            throw new InvalidStateTransitionException("Cannot modify a CLOSED maintenance ticket.");
        }

        // Validate actor-specific transition rules
        if (isTenant && !isOwner && !isAdmin) {
            // Tenant can only confirm resolution or reopen a resolved ticket
            if (currentStatus == MaintenanceStatus.RESOLVED && (targetStatus == MaintenanceStatus.CLOSED || targetStatus == MaintenanceStatus.IN_PROGRESS)) {
                // Permissible tenant action
            } else {
                throw new InvalidStateTransitionException("Tenants may only transition tickets from RESOLVED to CLOSED or re-open to IN_PROGRESS.");
            }
        }

        // Apply state updates
        ticket.setStatus(targetStatus);

        if (dto.getAssignedTo() != null && !dto.getAssignedTo().isBlank()) {
            ticket.setAssignedTo(dto.getAssignedTo().trim());
        }

        if (dto.getResolutionDetails() != null && !dto.getResolutionDetails().isBlank()) {
            ticket.setResolutionDetails(dto.getResolutionDetails().trim());
        }

        if (targetStatus == MaintenanceStatus.RESOLVED) {
            ticket.setResolvedAt(LocalDateTime.now());
        } else if (targetStatus == MaintenanceStatus.CLOSED) {
            ticket.setClosedAt(LocalDateTime.now());
        }

        MaintenanceTicket updated = maintenanceTicketRepository.save(ticket);
        log.info("Updated maintenance ticket #{} status to {} by user: {}", ticketId, targetStatus, userEmail);

        return maintenanceMapper.toResponse(updated);
    }
}
