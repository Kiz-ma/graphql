package com.matchme.config;

import com.matchme.entity.User;
import com.matchme.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    public DataInitializer(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    @Override
    public void run(String... args) {
        User u = new User();
        u.setEmail("test@example.com");
        u.setPassword("abc");
        userRepository.save(u);

        System.out.println("User created: " + u.getId());
    }
}
