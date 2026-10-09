package com.coxioxiInc.Budget.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name="budget",
        uniqueConstraints = {
            @UniqueConstraint(columnNames = {"userId", "source"})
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

    private LocalDate startDate;
    private LocalDate endDate;
}
