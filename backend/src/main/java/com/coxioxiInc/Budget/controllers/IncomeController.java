package com.coxioxiInc.Budget.controllers;

import com.coxioxiInc.Budget.dtos.SaveIncomeRequest;
import com.coxioxiInc.Budget.model.Income;
import com.coxioxiInc.Budget.services.IncomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/income")
public class IncomeController {

    @Autowired
    private IncomeService service;

    @PostMapping
    public Income createIncome(@RequestBody SaveIncomeRequest request, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());

        return service.createIncome(userId, request);
    }
}
