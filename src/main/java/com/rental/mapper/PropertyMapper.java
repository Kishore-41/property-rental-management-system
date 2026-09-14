package com.rental.mapper;

import com.rental.dto.property.PropertyCreateRequest;
import com.rental.dto.property.PropertyOwnerSummaryDto;
import com.rental.dto.property.PropertyResponse;
import com.rental.dto.property.PropertyUpdateRequest;
import com.rental.entity.Property;
import com.rental.entity.User;
import com.rental.entity.enums.PropertyStatus;
import org.springframework.stereotype.Component;

@Component
public class PropertyMapper {

    public PropertyResponse toResponse(Property property) {
        if (property == null) {
            return null;
        }

        PropertyOwnerSummaryDto ownerDto = null;
        if (property.getOwner() != null) {
            User owner = property.getOwner();
            ownerDto = PropertyOwnerSummaryDto.builder()
                    .id(owner.getId())
                    .email(owner.getEmail())
                    .firstName(owner.getFirstName())
                    .lastName(owner.getLastName())
                    .phoneNumber(owner.getPhoneNumber())
                    .build();
        }

        return PropertyResponse.builder()
                .id(property.getId())
                .title(property.getTitle())
                .description(property.getDescription())
                .addressLine1(property.getAddressLine1())
                .addressLine2(property.getAddressLine2())
                .city(property.getCity())
                .state(property.getState())
                .postalCode(property.getPostalCode())
                .monthlyRent(property.getMonthlyRent())
                .securityDeposit(property.getSecurityDeposit())
                .bedrooms(property.getBedrooms())
                .bathrooms(property.getBathrooms())
                .propertyType(property.getPropertyType())
                .status(property.getStatus())
                .owner(ownerDto)
                .createdAt(property.getCreatedAt())
                .updatedAt(property.getUpdatedAt())
                .build();
    }

    public Property toEntity(PropertyCreateRequest request, User owner) {
        if (request == null) {
            return null;
        }

        return Property.builder()
                .owner(owner)
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .addressLine1(request.getAddressLine1().trim())
                .addressLine2(request.getAddressLine2() != null ? request.getAddressLine2().trim() : null)
                .city(request.getCity().trim())
                .state(request.getState().trim())
                .postalCode(request.getPostalCode().trim())
                .monthlyRent(request.getMonthlyRent())
                .securityDeposit(request.getSecurityDeposit())
                .bedrooms(request.getBedrooms())
                .bathrooms(request.getBathrooms())
                .propertyType(request.getPropertyType())
                .status(PropertyStatus.AVAILABLE)
                .build();
    }

    public void updateEntityFromRequest(PropertyUpdateRequest request, Property property) {
        if (request == null || property == null) {
            return;
        }

        property.setTitle(request.getTitle().trim());
        property.setDescription(request.getDescription());
        property.setAddressLine1(request.getAddressLine1().trim());
        property.setAddressLine2(request.getAddressLine2() != null ? request.getAddressLine2().trim() : null);
        property.setCity(request.getCity().trim());
        property.setState(request.getState().trim());
        property.setPostalCode(request.getPostalCode().trim());
        property.setMonthlyRent(request.getMonthlyRent());
        property.setSecurityDeposit(request.getSecurityDeposit());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setPropertyType(request.getPropertyType());
        if (request.getStatus() != null) {
            property.setStatus(request.getStatus());
        }
    }
}
