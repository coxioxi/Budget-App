package com.coxioxiInc.Budget.user;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {
    @Id
    private UUID id;

    private String userName;

    private BigDecimal savings;

    public BigDecimal getSavings() {
        return savings;
    }

    public void setSavings(BigDecimal savings)  {
        this.savings = savings;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public void setId(UUID uuid) {
        this.id = uuid;
    }

    public UUID getId() {
        return id;
    }

    public String getUserName() {
        return userName;
    }
}
