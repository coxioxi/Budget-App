package com.coxioxiInc.Budget.entities;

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

    @Column(name = "user_id", nullable = false)
    private UUID userId;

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
