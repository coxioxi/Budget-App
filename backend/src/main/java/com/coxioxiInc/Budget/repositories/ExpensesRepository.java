package com.coxioxiInc.Budget.repositories;

import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ExpensesRepository extends JpaRepository<Expense, UUID> {
    Optional<Expense> deleteByIdAndUserId(UUID expenseId, UUID userId);

    Optional<Expense> findByIdAndUserId(UUID expenseId, UUID userId);

    Optional<Expense> findByNameAndUserId(String name, UUID userId);

    List<Expense> findAllByUserId(UUID userId);

    List<Expense> findByCategory(Category category, UUID userId);
}
