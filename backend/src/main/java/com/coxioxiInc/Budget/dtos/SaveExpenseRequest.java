package com.coxioxiInc.Budget.dtos;

import com.coxioxiInc.Budget.model.Category;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class SaveExpenseRequest {
    private UUID userid;
    private Category category;
    private LocalDateTime dateTime;
    private LocalDateTime dueDate;
    private BigDecimal amount;
    private String description;
    private boolean isPaid;
    private boolean isFixed;
    private boolean isCredit;

    public void setUserid(UUID userid) {
        this.userid = userid;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public void setDateTime(LocalDateTime dateTime) {
        this.dateTime = dateTime;
    }

    public void setDueDate(LocalDateTime dueDate) {
        this.dueDate = dueDate;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setPaid(boolean paid) {
        isPaid = paid;
    }

    public void setFixed(boolean fixed) {
        isFixed = fixed;
    }

    public void setCredit(boolean credit) {
        isCredit = credit;
    }

    public UUID getUserid() {
        return userid;
    }

    public Category getCategory() {
        return category;
    }

    public LocalDateTime getDateTime() {
        return dateTime;
    }

    public LocalDateTime getDueDate() {
        return dueDate;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getDescription() {
        return description;
    }

    public boolean isPaid() {
        return isPaid;
    }

    public boolean isFixed() {
        return isFixed;
    }

    public boolean isCredit() {
        return isCredit;
    }
}
