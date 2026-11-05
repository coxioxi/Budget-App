package com.coxioxiInc.Budget.services;

import com.coxioxiInc.Budget.dtos.SaveCreditCardRequest;
import com.coxioxiInc.Budget.model.CreditCard;
import com.coxioxiInc.Budget.repositories.CreditCardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CreditCardService {
    @Autowired
    CreditCardRepository repository;

    public CreditCard createCreditCard (SaveCreditCardRequest request){
        CreditCard creditCard = new CreditCard();

        creditCard.setBankName(request.getBankName());
        creditCard.setLimit(request.getCreditLimit());
        creditCard.setDueDate(request.getDueDate());

        return repository.save(creditCard);
    }

    public CreditCard updateCreditCard(UUID userId, SaveCreditCardRequest request){
        CreditCard creditCard = repository.findByIdAndUserId(request.getId(), userId).orElseThrow(() -> new RuntimeException("Credit card not found"));

        creditCard.setBankName(request.getBankName());
        creditCard.setLimit(request.getCreditLimit());
        creditCard.setDueDate(request.getDueDate());

        return repository.save(creditCard);
    }

    public List<CreditCard> getAllCreditCards(UUID userId) {
        return repository.findAllByUserId(userId);
    }

    public CreditCard getCreditCard(UUID userId, UUID creditCardId) {
        return repository.findByIdAndUserId(creditCardId, userId).orElseThrow(() -> new RuntimeException("Credit card not found"));
    }

    @Transactional
    public void deleteCreditCard(UUID userId, UUID creditCardId) {
        repository.deleteByIdAndUserId(creditCardId, userId);
    }
}
