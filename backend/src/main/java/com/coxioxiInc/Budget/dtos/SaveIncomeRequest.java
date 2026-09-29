package com.coxioxiInc.Budget.dtos;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class SaveIncomeRequest {
    private String source;
    private BigDecimal amount;
    private LocalDateTime date;

    public void setSource(String source) {
        this.source = source;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    public String getSource() {
        return source;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDateTime getDate() {
        return date;
    }
}
