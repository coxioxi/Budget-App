package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.entities.Budget;
import com.coxioxiInc.Budget.repositories.BudgetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;

    public BudgetService(BudgetRepository budgetRepository) {
        this.budgetRepository = budgetRepository;
    }

    public List<Budget> getUserBudget(UUID userId) {
        return budgetRepository.findByUserId(userId);
    }
}
