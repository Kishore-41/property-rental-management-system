package com.rental.service.impl;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.property.PropertyCreateRequest;
import com.rental.dto.property.PropertyResponse;
import com.rental.dto.property.PropertySearchCriteria;
import com.rental.dto.property.PropertyUpdateRequest;
import com.rental.entity.Property;
import com.rental.entity.User;
import com.rental.entity.enums.AgreementStatus;
import com.rental.entity.enums.PropertyStatus;
import com.rental.entity.enums.RentalRequestStatus;
import com.rental.entity.enums.RoleType;
import com.rental.exception.ResourceNotFoundException;
import com.rental.mapper.PropertyMapper;
import com.rental.repository.PropertyRepository;
import com.rental.repository.RentalAgreementRepository;
import com.rental.repository.RentalRequestRepository;
import com.rental.repository.UserRepository;
import com.rental.repository.specification.PropertySpecification;
import com.rental.service.PropertyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PropertyServiceImpl implements PropertyService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final List<String> ALLOWED_SORT_FIELDS = Arrays.asList(
            "createdAt", "monthlyRent", "title", "city", "bedrooms"
    );

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final RentalRequestRepository rentalRequestRepository;
    private final RentalAgreementRepository rentalAgreementRepository;
    private final PropertyMapper propertyMapper;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<PropertyResponse> searchProperties(
            PropertySearchCriteria criteria,
            int page,
            int size,
            String sortBy,
            String sortDir,
            boolean isPublicCatalog
    ) {
        Pageable pageable = createSanitizedPageable(page, size, sortBy, sortDir);
        Specification<Property> spec = PropertySpecification.buildSpecification(criteria, isPublicCatalog);

        Page<Property> propertyPage = propertyRepository.findAll(spec, pageable);
        Page<PropertyResponse> dtoPage = propertyPage.map(propertyMapper::toResponse);

        return PagedResponse.of(dtoPage);
    }

    @Override
    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
        return propertyMapper.toResponse(property);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<PropertyResponse> getPropertiesByOwner(String ownerEmail, int page, int size) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + ownerEmail));

        Pageable pageable = createSanitizedPageable(page, size, "createdAt", "desc");
        Page<Property> propertyPage = propertyRepository.findByOwnerId(owner.getId(), pageable);
        Page<PropertyResponse> dtoPage = propertyPage.map(propertyMapper::toResponse);

        return PagedResponse.of(dtoPage);
    }

    @Override
    @Transactional
    public PropertyResponse createProperty(PropertyCreateRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + ownerEmail));

        if (owner.getRole() != RoleType.OWNER && owner.getRole() != RoleType.ADMIN) {
            throw new AccessDeniedException("Only registered Owners or Administrators can create property listings.");
        }

        Property property = propertyMapper.toEntity(request, owner);
        Property savedProperty = propertyRepository.save(property);
        log.info("Created new property listing with id: {} by owner: {}", savedProperty.getId(), ownerEmail);

        return propertyMapper.toResponse(savedProperty);
    }

    @Override
    @Transactional
    public PropertyResponse updateProperty(Long id, PropertyUpdateRequest request, String requesterEmail, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));

        verifyOwnership(property, requesterEmail, isAdmin);

        propertyMapper.updateEntityFromRequest(request, property);
        Property updatedProperty = propertyRepository.save(property);
        log.info("Updated property id: {} by user: {}", id, requesterEmail);

        return propertyMapper.toResponse(updatedProperty);
    }

    @Override
    @Transactional
    public void deleteProperty(Long id, String requesterEmail, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));

        verifyOwnership(property, requesterEmail, isAdmin);

        // Invariant: Prevent deletion if active agreement exists
        if (rentalAgreementRepository.existsByPropertyIdAndStatus(id, AgreementStatus.ACTIVE)) {
            throw new IllegalStateException("Cannot delete property that has an active rental agreement.");
        }

        // Invariant: Prevent deletion if pending requests exist
        if (rentalRequestRepository.existsByPropertyIdAndStatus(id, RentalRequestStatus.PENDING)) {
            throw new IllegalStateException("Cannot delete property that has pending rental applications.");
        }

        propertyRepository.delete(property);
        log.info("Deleted property id: {} by user: {}", id, requesterEmail);
    }

    @Override
    @Transactional
    public PropertyResponse updatePropertyStatus(Long id, PropertyStatus status, String requesterEmail, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));

        verifyOwnership(property, requesterEmail, isAdmin);

        property.setStatus(status);
        Property updated = propertyRepository.save(property);
        log.info("Updated status of property id: {} to {}", id, status);

        return propertyMapper.toResponse(updated);
    }

    private void verifyOwnership(Property property, String requesterEmail, boolean isAdmin) {
        if (isAdmin) {
            return;
        }

        if (property.getOwner() == null || !property.getOwner().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You do not have permission to modify this property listing.");
        }
    }

    private Pageable createSanitizedPageable(int page, int size, String sortBy, String sortDir) {
        int safePage = Math.max(0, page);
        int safeSize = (size <= 0) ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);

        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        return PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));
    }
}
