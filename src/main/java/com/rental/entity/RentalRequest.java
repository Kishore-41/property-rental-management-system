package com.rental.entity;

import com.rental.entity.enums.RentalRequestStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.proxy.HibernateProxy;

import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(
    name = "rental_requests",
    indexes = {
        @Index(name = "idx_rental_requests_property_status", columnList = "property_id, status"),
        @Index(name = "idx_rental_requests_tenant_status", columnList = "tenant_id, status")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RentalRequest extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "property_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_rental_requests_property")
    )
    private Property property;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "tenant_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_rental_requests_tenant")
    )
    private User tenant;

    @NotNull
    @FutureOrPresent
    @Column(name = "proposed_start_date", nullable = false)
    private LocalDate proposedStartDate;

    @NotNull
    @Column(name = "proposed_end_date", nullable = false)
    private LocalDate proposedEndDate;

    @Lob
    @Column(name = "tenant_notes", columnDefinition = "TEXT")
    private String tenantNotes;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private RentalRequestStatus status = RentalRequestStatus.PENDING;

    @Override
    public final boolean equals(Object o) {
        if (this == o) return true;
        if (o == null) return false;
        Class<?> oEffectiveClass = o instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass() : o.getClass();
        Class<?> thisEffectiveClass = this instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass() : this.getClass();
        if (thisEffectiveClass != oEffectiveClass) return false;
        RentalRequest that = (RentalRequest) o;
        return getId() != null && Objects.equals(getId(), that.getId());
    }

    @Override
    public final int hashCode() {
        return this instanceof HibernateProxy proxy ? proxy.getHibernateLazyInitializer().getPersistentClass().hashCode() : getClass().hashCode();
    }
}
