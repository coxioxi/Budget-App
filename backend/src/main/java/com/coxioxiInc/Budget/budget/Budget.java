package com.coxioxiInc.Budget.budget;

import com.coxioxiInc.Budget.category.Category;
import com.coxioxiInc.Budget.user.User;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name="budget")
public class Budget {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne
    @JoinColumn(name="userId", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name="categoryId", nullable = false)
    private Category category;

    private BigDecimal amountLimit;

    private String name;

    private LocalDateTime startDate;
    private LocalDateTime endDate;
}
