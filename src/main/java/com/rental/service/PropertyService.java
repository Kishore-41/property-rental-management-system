package com.rental.service;

import com.rental.dto.common.PagedResponse;
import com.rental.dto.property.PropertyCreateRequest;
import com.rental.dto.property.PropertyResponse;
import com.rental.dto.property.PropertySearchCriteria;
import com.rental.dto.property.PropertyUpdateRequest;
import com.rental.entity.enums.PropertyStatus;

public interface PropertyService {

    PagedResponse<PropertyResponse> searchProperties(
            PropertySearchCriteria criteria,
            int page,
            int size,
            String sortBy,
            String sortDir,
            boolean isPublicCatalog
    );

    PropertyResponse getPropertyById(Long id);

    PagedResponse<PropertyResponse> getPropertiesByOwner(String ownerEmail, int page, int size);

    PropertyResponse createProperty(PropertyCreateRequest request, String ownerEmail);

    PropertyResponse updateProperty(Long id, PropertyUpdateRequest request, String requesterEmail, boolean isAdmin);

    void deleteProperty(Long id, String requesterEmail, boolean isAdmin);

    PropertyResponse updatePropertyStatus(Long id, PropertyStatus status, String requesterEmail, boolean isAdmin);
}
