//package com.matchme.config;
//
//import com.matchme.entity.User;
//import com.matchme.repository.UserRepository;
//import com.matchme.service.UserService;
//import org.springframework.boot.CommandLineRunner;
//import org.springframework.stereotype.Component;
//
//@Component
//public class DataInitializer implements CommandLineRunner {
//
//    private final UserService userService;
//
//    public DataInitializer(UserService userService) {
//        this.userService = userService;
//    }
//    @Override
//    public void run(String... args) {
//        User u = new User();
//        u.setEmail("testey@example.com");
//        u.setPassword("abdcd");
//        userService.saveUser(u);
//
//        System.out.println("User created: " + u.getId());
//    }
//}
