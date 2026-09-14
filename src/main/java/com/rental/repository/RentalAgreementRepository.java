package com.rental.repository;

import com.rental.entity.RentalAgreement;
import com.rental.entity.enums.AgreementStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentalAgreementRepository extends JpaRepository<RentalAgreement, Long> {

    boolean existsByPropertyIdAndStatus(Long propertyId, AgreementStatus status);

    boolean existsByPropertyIdAndTenantIdAndStatus(Long propertyId, Long tenantId, AgreementStatus status);

    Optional<RentalAgreement> findByPropertyIdAndTenantIdAndStatus(Long propertyId, Long tenantId, AgreementStatus status);

    Optional<RentalAgreement> findByAgreementNumber(String agreementNumber);

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"property", "property.owner", "tenant", "rentalRequest"})
    Optional<RentalAgreement> findById(@NonNull Long id);

    @EntityGraph(attributePaths = {"property", "tenant", "rentalRequest"})
    List<RentalAgreement> findByTenantIdOrderByCreatedAtDesc(Long tenantId);

    @EntityGraph(attributePaths = {"property", "tenant", "rentalRequest"})
    @Query("SELECT ra FROM RentalAgreement ra WHERE ra.property.owner.id = :ownerId ORDER BY ra.createdAt DESC")
    List<RentalAgreement> findByOwnerIdOrderByCreatedAtDesc(@Param("ownerId") Long ownerId);

    @EntityGraph(attributePaths = {"property", "tenant", "rentalRequest"})
    List<RentalAgreement> findByPropertyId(Long propertyId);
}
