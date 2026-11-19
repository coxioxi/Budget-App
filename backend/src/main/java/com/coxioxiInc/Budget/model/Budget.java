package com.coxioxiInc.Budget.model;

import com.coxioxiInc.Budget.enums.BudgetPeriod;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
        name="budget",
        uniqueConstraints = {
            @UniqueConstraint(columnNames = {"userId", "categoryId"})
        }
)
public class Budget {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "userId", nullable = false)
    private UUID userId;

    @ManyToOne
    @JoinColumn(name="categoryId", nullable = false)
    private Category category;

    private BigDecimal amountLimit;

    private String name;

    private BudgetPeriod period;

    private LocalDate startDate;

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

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

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }
}
