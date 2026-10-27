package com.coxioxiInc.Budget.services;


import com.coxioxiInc.Budget.dtos.SaveExpenseRequest;
import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.model.Expense;
import com.coxioxiInc.Budget.repositories.CategoryRepository;
import com.coxioxiInc.Budget.repositories.ExpensesRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ExpenseService {

    @Autowired
    private ExpensesRepository repository;

    @Autowired
    private CategoryRepository categoryRepository;

    public Expense createExpense(UUID userId, SaveExpenseRequest request) {
        Expense expense = new Expense();

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        expense.setUserId(userId);
        expense.setCategory(category);
        expense.setAmount(request.getAmount());
        expense.setIsCredit(request.isCredit());
        expense.setDate(request.getDate());
        expense.setDueDate(request.getDueDate());
        expense.setDescription(request.getDescription());
        expense.setIsFixed(request.isFixed());
        expense.setIsPaid(request.isPaid());

        return repository.save(expense);
    }

    public Expense updateExpense(UUID expenseId, UUID userId, SaveExpenseRequest request) {
        Expense expense = repository.findByIdAndUserId(expenseId, userId).orElseThrow(() -> new RuntimeException("Expense not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        expense.setUserId(userId);
        expense.setCategory(category);
        expense.setAmount(request.getAmount());
        expense.setIsCredit(request.isCredit());
        expense.setDate(request.getDate());
        expense.setDueDate(request.getDueDate());
        expense.setDescription(request.getDescription());
        expense.setIsFixed(request.isFixed());
        expense.setIsPaid(request.isPaid());

        return repository.save(expense);
    }

    public List<Expense> getAllExpenses(UUID userId) {
        return repository.findAllByUserId(userId);
    }

    public List<Expense> getExpenseByCategory(UUID userId, UUID categoryId) {
        return repository.findByCategoryId(categoryId, userId);
    }

    public BigDecimal getTotalExpenseAmount(UUID userId) {
        return repository.sumTotalExpenseAmounts(userId);
    }

    public BigDecimal getExpenseInTimeWindow(LocalDate startDate, LocalDate endDate, UUID userId) {
        return repository.sumAmountsByDateRangeAndUserId(startDate, endDate, userId);
    }

    @Transactional
    public void deleteExpense(UUID expenseId, UUID userId) {
        repository.deleteByIdAndUserId(expenseId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }
}
