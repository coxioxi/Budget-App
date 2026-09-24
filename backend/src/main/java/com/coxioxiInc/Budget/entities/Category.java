package com.coxioxiInc.Budget.entities;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name="category")
public class Category {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    private String name;

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public void setName(String name) {
        this.name = name;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }
}
