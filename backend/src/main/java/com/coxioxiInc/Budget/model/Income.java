package com.coxioxiInc.Budget.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name="Income")
public class Income {
    @Id
    @GeneratedValue
    private UUID id;

    private UUID userId;
    private String source;
    private LocalDateTime date;

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDateTime getDate() {
        return date;
    }

    public String getSource() {
        return source;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    private BigDecimal amount;
}
