package com.rental.security;

import com.rental.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component("propertySecurity")
@RequiredArgsConstructor
public class PropertySecurity {

    private final PropertyRepository propertyRepository;

    @Transactional(readOnly = true)
    public boolean isOwner(Long propertyId, String userEmail) {
        if (propertyId == null || userEmail == null) {
            return false;
        }

        return propertyRepository.findById(propertyId)
                .map(property -> property.getOwner() != null &&
                        property.getOwner().getEmail().equalsIgnoreCase(userEmail.trim()))
                .orElse(false);
    }
}
