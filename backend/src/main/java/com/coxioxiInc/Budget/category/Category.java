package com.coxioxiInc.Budget.category;

import com.coxioxiInc.Budget.user.User;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name="category")
public class Category {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne
    @JoinColumn(name="userId", nullable = false)
    private User user;

    private String name;
}
