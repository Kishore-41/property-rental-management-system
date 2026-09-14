package com.rental.entity;

import com.rental.entity.enums.AgreementStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.proxy.HibernateProxy;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(
    name = "rental_agreements",
    indexes = {
        @Index(name = "idx_agreements_property_status", columnList = "property_id, status"),
        @Index(name = "idx_agreements_tenant_status", columnList = "tenant_id, status")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_agreements_number", columnNames = "agreement_number"),
        @UniqueConstraint(name = "uk_agreements_rental_request", columnNames = "rental_request_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RentalAgreement extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 64)
    @Column(name = "agreement_number", nullable = false, unique = true, length = 64)
    private String agreementNumber;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "property_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_agreements_property")
    )
    private Property property;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "tenant_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_agreements_tenant")
    )
    private User tenant;

    @NotNull
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "rental_request_id",
        nullable = false,
        unique = true,
        foreignKey = @ForeignKey(name = "fk_agreements_rental_request")
    )
    private RentalRequest rentalRequest;

    @NotNull
    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @NotNull
    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    @Column(name = "monthly_rent", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyRent;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = true)
    @Column(name = "security_deposit", nullable = false, precision = 12, scale = 2)
    private BigDecimal securityDeposit;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private AgreementStatus status = AgreementStatus.ACTIVE;

    @Override
    public final boolean equals(Object o) {
        if (this == o) return true;
        if (o == null) return false;
        Class<?> oEffectiveClass = o instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass() : o.getClass();
        Class<?> thisEffectiveClass = this instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass() : this.getClass();
        if (thisEffectiveClass != oEffectiveClass) return false;
        RentalAgreement that = (RentalAgreement) o;
        return agreementNumber != null && Objects.equals(agreementNumber, that.agreementNumber);
    }

    @Override
    public final int hashCode() {
        return this instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass().hashCode() : getClass().hashCode();
    }
}
