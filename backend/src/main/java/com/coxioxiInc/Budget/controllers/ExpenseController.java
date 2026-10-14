package com.coxioxiInc.Budget.controllers;

import com.coxioxiInc.Budget.dtos.SaveExpenseRequest;
import com.coxioxiInc.Budget.model.Expense;
import com.coxioxiInc.Budget.services.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/expense")
public class ExpenseController {

    @Autowired
    private ExpenseService service;

    @PostMapping
    public Expense createExpense(@RequestBody SaveExpenseRequest request, Authentication authentication){
        UUID userId = UUID.fromString(authentication.getName());

        return service.createExpense(userId, request);
    }

    @PatchMapping("/{expenseId}")
    public Expense updateExpense(@RequestBody SaveExpenseRequest request, @PathVariable UUID expenseId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.updateExpense(expenseId, userId, request);
    }

    @GetMapping
    public List<Expense> getAllExpenses(Authentication authentication){
        UUID userId = UUID.fromString(authentication.getName());

        return service.getAllExpenses(userId);
    }

    @GetMapping("/{categoryId}")
    public List<Expense> getExpenseByCategory(@PathVariable UUID categoryId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.getExpenseByCategory(userId, categoryId);
    }

    @GetMapping("/total/range")
    public BigDecimal getExpenseAmountInTimeWindow(@RequestParam LocalDate startDate, @RequestParam LocalDate endDate, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.getExpenseInTimeWindow(startDate, endDate, userId);
    }

    @GetMapping("/total")
    public BigDecimal getTotalExpenseAmount(Authentication authentication){
        UUID userId = UUID.fromString(authentication.getName());

        return service.getTotalExpenseAmount(userId);
    }

    @DeleteMapping("/{expenseId}")
    public void deleteExpense(@PathVariable UUID expenseId, Authentication authentication){
        UUID userId = UUID.fromString(authentication.getName());

        service.deleteExpense(expenseId, userId);
    }
}
