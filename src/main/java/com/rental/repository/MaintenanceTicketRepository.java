package com.rental.repository;

import com.rental.entity.MaintenanceTicket;
import com.rental.entity.enums.MaintenanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MaintenanceTicketRepository extends JpaRepository<MaintenanceTicket, Long> {

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"property", "property.owner", "tenant"})
    Optional<MaintenanceTicket> findById(@NonNull Long id);

    @EntityGraph(attributePaths = {"property", "tenant"})
    Page<MaintenanceTicket> findByTenantIdOrderByCreatedAtDesc(Long tenantId, Pageable pageable);

    @EntityGraph(attributePaths = {"property", "tenant"})
    Page<MaintenanceTicket> findByPropertyIdOrderByCreatedAtDesc(Long propertyId, Pageable pageable);

    @EntityGraph(attributePaths = {"property", "tenant"})
    @Query("SELECT m FROM MaintenanceTicket m WHERE m.property.owner.id = :ownerId ORDER BY m.createdAt DESC")
    Page<MaintenanceTicket> findByOwnerIdOrderByCreatedAtDesc(@Param("ownerId") Long ownerId, Pageable pageable);

    long countByPropertyIdAndStatus(Long propertyId, MaintenanceStatus status);
}
