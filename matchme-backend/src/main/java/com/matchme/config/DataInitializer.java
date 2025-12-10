package com.matchme.config;

import com.matchme.entity.User;

import com.matchme.service.UserPreferencesService;
import com.matchme.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;


import com.matchme.entity.UserPreferences;

import org.springframework.context.annotation.Bean;


import java.time.LocalDate;
import java.util.List;
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserService userService;
    private final UserPreferencesService userPreferencesService;

    public DataInitializer(UserService userService, UserPreferencesService preferencesService) {
        this.userService = userService;
        this.userPreferencesService = preferencesService;
    }
    @Override
    public void run(String... args) {
//        User u = new User();
//        u.setEmail("testey@example.com");
//        u.setPassword("abdcd");
//        userService.saveUser(u);
//
//        System.out.println("User created: " + u.getId());
    }
//    @Bean
//    public CommandLineRunner loadTestData() {
//        return args -> {
//
//            // --------- USERS DATA ---------
//            Object[][] usersData = new Object[][]{
//                    {"alicey@example.com", "Alice", "Smith", LocalDate.of(1995,6,14), "Tallinn",
//                            List.of("Action", "Comedy"), List.of("Horror"),
//                            List.of(101L,102L), List.of(201L),
//                            List.of(301L,302L), List.of(),
//                            List.of(401L), List.of(), List.of("1990s"), List.of()},
//                    {"bob@example.com", "Bob", "Johnson", LocalDate.of(1993,4,20), "Tartu",
//                            List.of("Action", "Sci-Fi"), List.of("Comedy"),
//                            List.of(101L,103L), List.of(202L),
//                            List.of(303L,304L), List.of(),
//                            List.of(402L), List.of(), List.of("1980s"), List.of()},
//                    {"carol@example.com", "Carol", "Miller", LocalDate.of(1990,2,10), "Tallinn",
//                            List.of("Romance","Comedy"), List.of("Horror"),
//                            List.of(104L,105L), List.of(203L),
//                            List.of(305L,306L), List.of(306L),
//                            List.of(403L), List.of(401L), List.of("2000s"), List.of()},
//                    {"dave@example.com", "Dave", "Wilson", LocalDate.of(1992,9,5), "Tartu",
//                            List.of("Action","Thriller"), List.of("Romance"),
//                            List.of(106L,101L), List.of(204L),
//                            List.of(301L,307L), List.of(305L),
//                            List.of(404L), List.of(403L), List.of("1990s"), List.of()},
//                    {"eve@example.com", "Eve", "Davis", LocalDate.of(1994,12,1), "Tallinn",
//                            List.of("Horror","Thriller"), List.of("Comedy"),
//                            List.of(107L,108L), List.of(102L),
//                            List.of(308L,309L), List.of(303L),
//                            List.of(405L), List.of(401L), List.of("2010s"), List.of()}
//            };
//
//            for (Object[] u : usersData) {
//                // --- create user ---
//                User user = new User();
//                user.setEmail((String) u[0]);
//                user.setUsername(((String) u[1]).toLowerCase());
//                user.setPassword("password");
//                user.setRole(com.matchme.dto.Role.USER);
//
//                user.setUserProfile(userService.getOrCreateUserProfile(user));
//                user.getUserProfile().setFirstName((String) u[1]);
//                user.getUserProfile().setLastName((String) u[2]);
//                user.getUserProfile().setDateOfBirth((LocalDate) u[3]);
//
//                user = userService.saveUser(user);
//
//                // --- create preferences ---
//                UserPreferences prefs = new UserPreferences();
//                prefs.setUser(user);
//                prefs.setLocation((String) u[4]);
//                prefs.setFavoriteGenres((List<String>) u[5]);
//                prefs.setDislikedGenres((List<String>) u[6]);
//                prefs.setFavoriteMovies((List<Long>) u[7]);
//                prefs.setDislikedMovies((List<Long>) u[8]);
//                prefs.setFavoriteActors((List<Long>) u[9]);
//                prefs.setDislikedActors((List<Long>) u[10]);
//                prefs.setFavoriteDirectors((List<Long>) u[11]);
//                prefs.setDislikedDirectors((List<Long>) u[12]);
//                prefs.setFavoriteDecades((List<String>) u[13]);
//                prefs.setDislikedDecades((List<String>) u[14]);
//
//                userPreferencesService.savePreferences(prefs);
//            }
//
//            System.out.println("5 test users with preferences loaded");
//        };
//    }
}
