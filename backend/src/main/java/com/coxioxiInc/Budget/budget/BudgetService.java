package com.coxioxiInc.Budget.budget;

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
