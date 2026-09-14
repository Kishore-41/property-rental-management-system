package com.rental.repository;

import com.rental.entity.RentalRequest;
import com.rental.entity.enums.RentalRequestStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentalRequestRepository extends JpaRepository<RentalRequest, Long> {

    boolean existsByPropertyIdAndStatus(Long propertyId, RentalRequestStatus status);

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"property", "property.owner", "tenant"})
    Optional<RentalRequest> findById(@NonNull Long id);

    @EntityGraph(attributePaths = {"property", "tenant"})
    List<RentalRequest> findByTenantIdOrderByCreatedAtDesc(Long tenantId);

    @EntityGraph(attributePaths = {"property", "tenant"})
    List<RentalRequest> findByPropertyIdOrderByCreatedAtDesc(Long propertyId);

    List<RentalRequest> findByPropertyIdAndStatus(Long propertyId, RentalRequestStatus status);
}
