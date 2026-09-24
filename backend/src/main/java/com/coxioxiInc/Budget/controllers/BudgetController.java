package com.coxioxiInc.Budget.controllers;

import com.coxioxiInc.Budget.entities.Budget;
import com.coxioxiInc.Budget.services.BudgetService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/budget")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public List<Budget> getBudgets(Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return budgetService.getUserBudget(userId);
    }
}
