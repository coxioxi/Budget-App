package com.coxioxiInc.Budget.user;



import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;


    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public User creatUser (@RequestBody CreateUserRequest request, Authentication authentication){
        UUID userId = UUID.fromString(authentication.getName());

        return userService.addNewUser(request, userId);
    }

}
