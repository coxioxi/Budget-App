package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveCategoryRequest;
import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.repositories.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.awt.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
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

        // New categories go to the end of the user's list.
        category.setNonFixedDisplayOrder(repository.findMaxNonFixedDisplayOrderByUserId(userId) + 1);
        category.setFixedDisplayOrder(repository.findMaxFixedDisplayOrderByUserId(userId) + 1);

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

    /**
     * Saves the user's category order. {@code categoryIds} must list every one
     * of the user's categories exactly once, in the new order, so a stale or
     * tampered list can't reorder (or reference) anyone else's categories.
     */
    @Transactional
    public List<Category> reorderCategories(UUID userId, List<UUID> categoryIds, boolean isFixed) {
        if (categoryIds == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "categoryIds is required");
        }

        Map<UUID, Category> userCategories = new HashMap<>();
        for (Category category : repository.findAllByUserId(userId)) {
            userCategories.put(category.getId(), category);
        }

        if (categoryIds.size() != userCategories.size()
                || new HashSet<>(categoryIds).size() != categoryIds.size()
                || !userCategories.keySet().containsAll(categoryIds)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "categoryIds must list each of your categories exactly once");
        }

        List<Category> ordered = new ArrayList<>(categoryIds.size());
        for (int position = 0; position < categoryIds.size(); position++) {
            Category category = userCategories.get(categoryIds.get(position));

            if (isFixed)
                category.setFixedDisplayOrder(position);
            else
                category.setNonFixedDisplayOrder(position);
            ordered.add(category);
        }

        return repository.saveAll(ordered);
    }

    public Category getCategory(String name, UUID userId) {
        return repository.findByNameAndUserId(name, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }

    @Transactional
    public void deleteCategory(UUID categoryId, UUID userId) {
        repository.deleteByIdAndUserId(categoryId, userId).orElseThrow(() -> new RuntimeException("Category not found"));
    }
}
