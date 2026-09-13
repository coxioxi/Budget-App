package com.coxioxiInc.Budget.expense;

import com.coxioxiInc.Budget.category.Category;
import com.coxioxiInc.Budget.user.User;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name="expenses")
public class Expenses {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne
    @JoinColumn(name="userId", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name="categoryId", nullable = false)
    private Category category;


    private LocalDateTime date;
    private LocalDateTime dueDate;

    private BigDecimal amount;
    private boolean isPaid;
    private boolean isFixed;
    private boolean isCredit;


    private String description;
}
