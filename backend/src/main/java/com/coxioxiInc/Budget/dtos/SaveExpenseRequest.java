package com.coxioxiInc.Budget.dtos;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class SaveExpenseRequest {
    private UUID userid;
    private UUID categoryId;
    private LocalDateTime dateTime;
    private LocalDateTime dueDate;
    private BigDecimal amount;
    private String description;

    @JsonProperty("isPaid")
    private boolean isPaid;

    @JsonProperty("isFixed")
    private boolean isFixed;

    @JsonProperty("isCredit")
    private boolean isCredit;

    public void setUserid(UUID userid) {
        this.userid = userid;
    }

    public void setCategoryId(UUID categoryId) {
        this.categoryId = categoryId;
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

    public UUID getCategoryId() {
        return categoryId;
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
