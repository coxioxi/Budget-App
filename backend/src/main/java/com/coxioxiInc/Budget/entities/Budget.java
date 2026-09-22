package com.coxioxiInc.Budget.entities;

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

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne
    @JoinColumn(name="categoryId", nullable = false)
    private Category category;

    private BigDecimal amountLimit;

    private String name;

    private LocalDateTime startDate;
    private LocalDateTime endDate;
}
