package com.coxioxiInc.Budget.repositories;

import com.coxioxiInc.Budget.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {

    List<Budget> findAllByUserId(UUID userId);

    Optional<Budget> findByIdAndUserId(UUID budgetId, UUID userId);

    Optional<Budget> findByCategoryIdAndUserId(UUID categoryId , UUID userId);

    Optional<Budget> deleteByIdAndUserId(UUID budgetId, UUID userId);
}
