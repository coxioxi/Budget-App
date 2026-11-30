package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveBudgetRequest;
import com.coxioxiInc.Budget.dtos.UpdateBudgetRequest;
import com.coxioxiInc.Budget.model.Budget;
import com.coxioxiInc.Budget.repositories.BudgetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    public Budget createBudget(UUID userId, SaveBudgetRequest request) {
        Budget budget = new Budget();

        budget.setUserId(userId);
        budget.setName(request.getName());
        budget.setPeriod(request.getPeriod());
        budget.setStartDate(request.getStartDate());
        budget.setCategory(request.getCategory());
        budget.setAmountLimit(request.getAmountLimit());
        budget.setActive(request.isActive());

        return budgetRepository.save(budget);
    }

    /**
     * Returns the user's general budget (no category), creating it the first
     * time. Calling it again returns the same budget, so the frontend can call
     * it on every load to make sure it exists.
     */
    @Transactional
    public Budget getOrCreateGeneralBudget(UUID userId) {
        return budgetRepository.findByUserIdAndCategoryIsNull(userId).orElseGet(() -> {
            Budget budget = new Budget();
            budget.setUserId(userId);
            budget.setName("General");

            return budgetRepository.save(budget);
        });
    }

    public Budget updateBudget(UUID userId, UUID budgetId, UpdateBudgetRequest request) {
        validate(request);

        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget not found"));

        budget.setPeriod(request.getPeriod());
        budget.setStartDate(request.getStartDate());
        budget.setAmountLimit(request.getAmountLimit());
        budget.setActive(request.isActive());

        return budgetRepository.save(budget);
    }

    private static void validate(UpdateBudgetRequest request) {
        BigDecimal limit = request.getAmountLimit();

        if (limit != null && limit.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The limit must be greater than zero, or empty for no limit");
        }

        if ((request.getPeriod() == null) != (request.getStartDate() == null)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Set the period and start date together, or leave both empty");
        }

        // Progress is measured per period, so a limit needs one.
        if (limit != null && request.getPeriod() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A limit needs a period and start date");
        }
    }

    public Budget getUserBudget(UUID budgetId,UUID userId) {
        return budgetRepository.findByIdAndUserId(budgetId, userId).orElseThrow(() -> new RuntimeException("Budget not found"));
    }

    public List<Budget> getAllBudgets(UUID userId) {
        return budgetRepository.findAllByUserId(userId);
    }

    @Transactional
    public void deleteBudget(UUID categoryId, UUID userId) {
        budgetRepository.deleteByCategoryIdAndUserId(categoryId, userId);
    }
}
