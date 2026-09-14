package com.rental.repository;

import com.rental.entity.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"owner"})
    Page<Property> findAll(@Nullable Specification<Property> spec, @NonNull Pageable pageable);

    @Override
    @NonNull
    @EntityGraph(attributePaths = {"owner"})
    Optional<Property> findById(@NonNull Long id);

    @EntityGraph(attributePaths = {"owner"})
    Page<Property> findByOwnerId(Long ownerId, Pageable pageable);
}
