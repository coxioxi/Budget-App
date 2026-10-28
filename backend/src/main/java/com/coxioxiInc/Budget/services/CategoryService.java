package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveCategoryRequest;
import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.repositories.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository repository;

    public Category createUserCategory(UUID userId, SaveCategoryRequest request) {
        Optional<Category> existingCategory = repository.findByNameAndUserId(request.getName(), userId);

        if(existingCategory.isPresent())
            return existingCategory.get();

        Category category = new Category();

        category.setUserId(userId);
        category.setName(request.getName());
        category.setColor(request.getColor());

        return repository.save(category);
    }

    public Category updateCategory(UUID categoryId, UUID userId, SaveCategoryRequest request) {
        Optional<Category> existingCategory = repository.findByNameAndColorAndUserId(request.getName(), request.getColor(), userId);

        if(existingCategory.isPresent())
            return existingCategory.get();

        Category category = repository.findByIdAndUserId(categoryId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
        category.setName(request.getName());
        category.setColor(request.getColor());

        return repository.save(category);
    }

    public List<Category> getAllCategories(UUID userId) {
        return repository.findAllByUserId(userId);
    }

    public Category getCategory(String name, UUID userId) {
        return repository.findByNameAndUserId(name, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }

    @Transactional
    public void deleteCategory(UUID categoryId, UUID userId) {
        repository.deleteByIdAndUserId(categoryId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }
}
