package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveBudgetRequest;
import com.coxioxiInc.Budget.model.Budget;
import com.coxioxiInc.Budget.repositories.BudgetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    public Budget createBudget(UUID userId, SaveBudgetRequest request) {
        Optional<Budget> existingBudget = budgetRepository.findByCategoryIdAndUserId(request.getCategory().getId(), userId);

        if(request.getCategory().getId() != null && existingBudget.isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This budget already exists");
        } else if (existingBudget.isPresent()){
            if (request.getPeriod().equals(existingBudget.get().getPeriod()))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A budget for this time period already exists");
        }

        Budget budget = new Budget();

        budget.setName(request.getName());
        budget.setName(request.getName());
        budget.setPeriod(request.getPeriod());
        budget.setCategory(request.getCategory());
        budget.setAmountLimit(request.getAmountLimit());

        return budgetRepository.save(budget);
    }

    public Budget getUserBudget(UUID budgetId,UUID userId) {
        return budgetRepository.findByIdAndUserId(budgetId, userId).orElseThrow(() -> new RuntimeException("Budget not found"));
    }

    public List<Budget> getAllBudgets(UUID userId) {
        return budgetRepository.findAllByUserId(userId);
    }

    public void deleteBudget(UUID budgetId, UUID userId) {
        budgetRepository.deleteByIdAndUserId(budgetId, userId);
    }
}
