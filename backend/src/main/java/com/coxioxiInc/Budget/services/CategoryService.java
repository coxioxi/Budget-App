package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveCategoryRequest;
import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.repositories.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository repository;

    public Optional<Category> createUserCategory(UUID userId, SaveCategoryRequest request) {
        Optional<Category> existingCategory = repository.findByNameAndUserId(request.getName(), userId);

        if(existingCategory.isPresent())
            return existingCategory;


        Category category = new Category();

        category.setUserId(userId);
        category.setName(request.getName());

        return Optional.of(repository.save(category));
    }

    public Optional<Category> updateCategory(UUID categoryId, UUID userId, SaveCategoryRequest request) {
        Optional<Category> existingCategory = repository.findByNameAndUserId(request.getName(), userId);

        if(existingCategory.isPresent())
            return existingCategory;

        Category category = repository.findByIdAndUserId(categoryId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
        category.setName(request.getName());

        return Optional.of(repository.save(category));
    }

    public List<Category> getAllCategories(UUID userId) {
        return repository.findAllByUserId(userId);
    }

    public Category getCategory(String name, UUID userId) {
        return repository.findByNameAndUserId(name, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }

    public void deleteCategory(UUID categoryId, UUID userId) {
        repository.deleteByIdAndUserId(categoryId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }
}
