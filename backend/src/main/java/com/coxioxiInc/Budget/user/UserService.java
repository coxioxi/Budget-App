package com.coxioxiInc.Budget.user;

import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService (UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User addNewUser (CreateUserRequest request, UUID userId) {
        User user = new User();

        user.setId(userId);
        user.setUserName(request.getName());
        return userRepository.save(user);
    }
}
