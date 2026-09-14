package com.rental.repository.specification;

import com.rental.dto.property.PropertySearchCriteria;
import com.rental.entity.Property;
import com.rental.entity.enums.PropertyStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class PropertySpecification {

    public static Specification<Property> buildSpecification(PropertySearchCriteria criteria, boolean defaultToAvailableOnly) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (criteria != null) {
                // City filtering (case-insensitive partial match)
                if (StringUtils.hasText(criteria.getCity())) {
                    predicates.add(cb.like(
                            cb.lower(root.get("city")),
                            "%" + criteria.getCity().trim().toLowerCase() + "%"
                    ));
                }

                // State filtering (case-insensitive exact match)
                if (StringUtils.hasText(criteria.getState())) {
                    predicates.add(cb.equal(
                            cb.lower(root.get("state")),
                            criteria.getState().trim().toLowerCase()
                    ));
                }

                // Min Rent
                if (criteria.getMinRent() != null) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("monthlyRent"), criteria.getMinRent()));
                }

                // Max Rent
                if (criteria.getMaxRent() != null) {
                    predicates.add(cb.lessThanOrEqualTo(root.get("monthlyRent"), criteria.getMaxRent()));
                }

                // Bedrooms
                if (criteria.getBedrooms() != null) {
                    predicates.add(cb.equal(root.get("bedrooms"), criteria.getBedrooms()));
                }

                // Bathrooms
                if (criteria.getBathrooms() != null) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("bathrooms"), criteria.getBathrooms()));
                }

                // Property Type
                if (criteria.getPropertyType() != null) {
                    predicates.add(cb.equal(root.get("propertyType"), criteria.getPropertyType()));
                }

                // Status
                if (criteria.getStatus() != null) {
                    predicates.add(cb.equal(root.get("status"), criteria.getStatus()));
                } else if (defaultToAvailableOnly) {
                    predicates.add(cb.equal(root.get("status"), PropertyStatus.AVAILABLE));
                }
            } else if (defaultToAvailableOnly) {
                predicates.add(cb.equal(root.get("status"), PropertyStatus.AVAILABLE));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
