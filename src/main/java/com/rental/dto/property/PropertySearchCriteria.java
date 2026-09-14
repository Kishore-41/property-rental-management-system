package com.rental.dto.property;

import com.rental.entity.enums.PropertyStatus;
import com.rental.entity.enums.PropertyType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertySearchCriteria {

    private String city;
    private String state;
    private BigDecimal minRent;
    private BigDecimal maxRent;
    private Integer bedrooms;
    private Integer bathrooms;
    private PropertyType propertyType;
    private PropertyStatus status;
}
