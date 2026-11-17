package com.coxioxiInc.Budget.dtos;

import com.coxioxiInc.Budget.enums.BudgetPeriod;
import com.coxioxiInc.Budget.model.Category;

import java.math.BigDecimal;
import java.util.UUID;

public class SaveBudgetRequest {
    private UUID userId;
    private Category category;
    private BigDecimal amountLimit;
    private String name;
    private BudgetPeriod period;

    public UUID getUserId() {return userId;}

    public void setUserId(UUID userId) {this.userId = userId;}

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public BigDecimal getAmountLimit() {
        return amountLimit;
    }

    public void setAmountLimit(BigDecimal amountLimit) {
        this.amountLimit = amountLimit;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BudgetPeriod getPeriod() {
        return period;
    }

    public void setPeriod(BudgetPeriod period) {
        this.period = period;
    }
}
