package com.coxioxiInc.Budget.controllers;

import com.coxioxiInc.Budget.dtos.CreateCategoryRequest;
import com.coxioxiInc.Budget.entities.Category;
import com.coxioxiInc.Budget.services.CategoryService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/category")
public class CategoryController {
    private final CategoryService service;

    public CategoryController(CategoryService service) {this.service = service;}

    @PostMapping
    public Category createCategory(@RequestBody CreateCategoryRequest request, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.createUserCategory(userId, request);
    }
}

