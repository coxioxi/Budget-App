package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.CreateCategoryRequest;
import com.coxioxiInc.Budget.entities.Category;
import com.coxioxiInc.Budget.repositories.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {this.repository = repository;}

    public Category createUserCategory(UUID userId, CreateCategoryRequest request) {
        Category category = new Category();

        category.setUserId(userId);
        category.setName(request.getName());

        return repository.save(category);
    }

    public void deleteCategory(UUID categoryId, UUID userId) {
        int deleted = repository.deleteByIdAndUserId(categoryId, userId);

        if(deleted == 0) {
            throw new RuntimeException("Category not found");
        }
    }
}
