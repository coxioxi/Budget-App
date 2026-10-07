package com.coxioxiInc.Budget.repositories;

import com.coxioxiInc.Budget.model.Income;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncomeRepository extends JpaRepository<Income, UUID> {
    Optional<Income> deleteByIdAndUserId(UUID categoryId, UUID userId);

    Optional<Income> findByIdAndUserId(UUID categoryId, UUID userId);

    Optional<Income> findBySourceAndUserId(String source, UUID userId);

    List<Income> findAllByUserId(UUID userId);
}
