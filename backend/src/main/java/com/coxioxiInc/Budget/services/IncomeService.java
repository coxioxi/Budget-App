package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveIncomeRequest;
import com.coxioxiInc.Budget.model.Income;
import com.coxioxiInc.Budget.repositories.IncomeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class IncomeService {

    @Autowired
    IncomeRepository repository;

    public Income createIncome(UUID userId, SaveIncomeRequest request) {
        Income income = new Income();

        income.setUserId(userId);
        income.setSource(request.getSource());
        income.setAmount(request.getAmount());
        income.setDate(request.getDate());

        return repository.save(income);
    }
}
