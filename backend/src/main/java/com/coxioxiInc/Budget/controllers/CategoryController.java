package com.coxioxiInc.Budget.controllers;

import com.coxioxiInc.Budget.dtos.SaveCategoryRequest;
import com.coxioxiInc.Budget.model.Category;
import com.coxioxiInc.Budget.services.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/category")
public class CategoryController {

    @Autowired
    private CategoryService service;

    @PostMapping
    public Category createCategory(@RequestBody SaveCategoryRequest request, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.createUserCategory(userId, request);
    }

    @PatchMapping("/{categoryId}")
    public void updateCategory(@RequestBody SaveCategoryRequest request, @PathVariable UUID categoryId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        service.updateCategory(categoryId, userId, request);
    }

    @GetMapping
    public List<Category> getAllCategories(Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.getAllCategories(userId);
    }

    @GetMapping("/{categoryId}")
    public Category getCategory(@PathVariable UUID categoryId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.getCategory(categoryId, userId);
    }

    @DeleteMapping("/{categoryId}")
    public void deleteCategory(@PathVariable UUID categoryId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        service.deleteCategory(categoryId, userId);
    }
}

