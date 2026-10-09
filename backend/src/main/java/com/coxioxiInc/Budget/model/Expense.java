package com.coxioxiInc.Budget.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name="expenses")
public class Expense {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "userId", nullable = false)
    private UUID userId;

    @ManyToOne
    @JoinColumn(name = "categoryId", nullable = false)
    private Category category;

    private LocalDate date;
    private LocalDate dueDate;

    private BigDecimal amount;
    private boolean isPaid;
    private boolean isFixed;
    private boolean isCredit;
    private String description;

    public UUID getId() {return id;}

    public UUID getUserId() {
        return userId;
    }

    public Category getCategory() {
        return category;
    }

    public LocalDate getDate() {
        return date;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public BigDecimal getAmount() {
        return amount;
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

    public String getDescription() {
        return description;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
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

    public void setDescription(String description) {
        this.description = description;
    }
}
