package com.rental.dto.property;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyOwnerSummaryDto {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
}
