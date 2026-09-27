package com.coxioxiInc.Budget.repositories;

import com.coxioxiInc.Budget.entities.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {
    int deleteByIdAndUserId(UUID categoryId, UUID userId);
}
