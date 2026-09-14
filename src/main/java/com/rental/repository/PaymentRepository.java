package com.rental.repository;

import com.rental.entity.Payment;
import com.rental.entity.enums.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByTransactionReference(String transactionReference);

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"rentalAgreement", "rentalAgreement.property", "payer"})
    Optional<Payment> findById(@NonNull Long id);

    @EntityGraph(attributePaths = {"rentalAgreement", "rentalAgreement.property", "payer"})
    Page<Payment> findByPayerIdOrderByCreatedAtDesc(Long payerId, Pageable pageable);

    @EntityGraph(attributePaths = {"rentalAgreement", "rentalAgreement.property", "payer"})
    List<Payment> findByRentalAgreementIdOrderByCreatedAtDesc(Long agreementId);

    @EntityGraph(attributePaths = {"rentalAgreement", "rentalAgreement.property", "payer"})
    @Query("SELECT p FROM Payment p WHERE p.rentalAgreement.property.owner.id = :ownerId ORDER BY p.createdAt DESC")
    Page<Payment> findByOwnerIdOrderByCreatedAtDesc(@Param("ownerId") Long ownerId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p " +
           "WHERE p.rentalAgreement.property.owner.id = :ownerId AND p.status = :status")
    BigDecimal calculateTotalRevenueForOwner(@Param("ownerId") Long ownerId, @Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p " +
           "WHERE p.rentalAgreement.id = :agreementId AND p.status = :status")
    BigDecimal calculateTotalPaidForAgreement(@Param("agreementId") Long agreementId, @Param("status") PaymentStatus status);
}
