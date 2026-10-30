package com.coxioxiInc.Budget.dtos;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class SaveCreditCardRequest {
    private UUID id;
    private UUID userId;
    private String bankName;
    private BigDecimal limit;
    private LocalDate dueDate;

    public UUID getUserId() {
        return userId;
    }

    public String getBankName() {
        return bankName;
    }

    public BigDecimal getLimit() {
        return limit;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public void setBankName(String bankName) {
        this.bankName = bankName;
    }

    public void setLimit(BigDecimal limit) {
        this.limit = limit;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public UUID getId() {
        return id;
    }
}
