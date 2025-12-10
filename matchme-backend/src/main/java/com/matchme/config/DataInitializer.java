//package com.matchme.config; // Adjust package as needed
//
//import com.matchme.dto.Role;
//import com.matchme.entity.User;
//import com.matchme.entity.UserProfile; // Assuming you have this entity
//import com.matchme.entity.UserPreferences;
//import com.matchme.service.UserPreferencesService;
//import com.matchme.service.UserService;
//import org.springframework.boot.CommandLineRunner;
//import org.springframework.stereotype.Component;
//
//import java.time.LocalDate;
//import java.util.ArrayList;
//import java.util.Collections;
//import java.util.List;
//import java.util.Random;
//import java.util.UUID;
//import java.util.concurrent.ThreadLocalRandom;
//import java.util.stream.Collectors;
//import java.util.stream.LongStream;
//
//@Component
//public class DataInitializer implements CommandLineRunner {
//
//    private final UserService userService;
//    private final UserPreferencesService userPreferencesService;
//
//    // CRITICAL: Inject all services needed
//    public DataInitializer(UserService userService, UserPreferencesService userPreferencesService) {
//        this.userService = userService;
//        this.userPreferencesService = userPreferencesService;
//    }
//
//    // --- Data Pools for Randomization ---
//    private static final Random RANDOM = new Random();
//    private static final List<String> CITIES = List.of("Tallinn", "Tartu", "Narva", "Pärnu", "Viljandi");
//    private static final List<String> GENRES = List.of("Action", "Comedy", "Sci-Fi", "Horror", "Thriller", "Romance", "Drama", "Documentary", "Fantasy");
//    private static final List<String> DECADES = List.of("1970s", "1980s", "1990s", "2000s", "2010s", "2020s");
//
//    private static final List<Long> MOVIE_IDS = LongStream.rangeClosed(100L, 200L).boxed().collect(Collectors.toList());
//    private static final List<Long> ACTOR_IDS = LongStream.rangeClosed(300L, 400L).boxed().collect(Collectors.toList());
//    private static final List<Long> DIRECTOR_IDS = LongStream.rangeClosed(500L, 600L).boxed().collect(Collectors.toList());
//
//    private static final int NUM_RANDOM_USERS = 150;
//
//    @Override
//    public void run(String... args) {
//
//        // --- 1. Load 4 Essential Functional Test Users (IDs 1-4) ---
//        // Alice (ID 1)
//        createFunctionalUser("alicey@example.com", "Alice", "Tallinn", "1995-06-14",
//                List.of("Action", "Sci-Fi"), List.of("Romance"), List.of(101L, 102L), List.of(201L), List.of("1990s"));
//
//        // Bob (ID 2)
//        createFunctionalUser("bob@example.com", "Bob", "Tartu", "1993-04-20",
//                List.of("Comedy", "Thriller"), List.of("Horror"), List.of(103L, 104L), List.of(202L), List.of("1980s"));
//
//        // Charlie (ID 3) - Perfect Match for Alice
//        createFunctionalUser("charlie@example.com", "Charlie", "Tallinn", "1990-02-10",
//                List.of("Action", "Sci-Fi"), List.of("Drama"), List.of(101L, 102L, 105L), List.of(203L), List.of("1990s"));
//
//        // Anti-Match (ID 4) - Anti-Match for Alice
//        createFunctionalUser("antimatch@example.com", "Anti", "Tallinn", "1992-09-05",
//                List.of("Documentary"), List.of("Action", "Sci-Fi"), List.of(106L), List.of(101L, 102L), List.of("2000s"));
//
//
//        // --- 2. Load High-Volume Random Users (starting at ID 5) ---
//        for (int i = 0; i < NUM_RANDOM_USERS; i++) {
//            createRandomUser();
//        }
//
//        System.out.println(String.format("Data Load Complete: %d functional and %d random users created.", 4, NUM_RANDOM_USERS));
//    }
//
//    // --- Helper to create functional test users ---
//    private User createFunctionalUser(String email, String firstName, String location, String dob,
//                                      List<String> favGenres, List<String> disGenres, List<Long> favMovies,
//                                      List<Long> disMovies, List<String> favDecades) {
//
//        User user = new User();
//        user.setEmail(email);
//        user.setUsername(firstName.toLowerCase());
//        user.setPassword("password");
//        user.setRole(Role.USER);
//
//        UserProfile profile = new UserProfile();
//        profile.setFirstName(firstName);
//        profile.setLastName("TestUser");
//        profile.setDateOfBirth(LocalDate.parse(dob));
//        profile.setUser(user);
//        user.setUserProfile(profile);
//
//        user = userService.saveUser(user);
//
//        UserPreferences prefs = new UserPreferences();
//        prefs.setUser(user);
//        prefs.setLocation(location);
//        prefs.setFavoriteGenres(favGenres);
//        prefs.setDislikedGenres(disGenres);
//        prefs.setFavoriteMovies(favMovies);
//        prefs.setDislikedMovies(disMovies);
//
//        prefs.setFavoriteActors(getRandomSubset(ACTOR_IDS, 2));
//        prefs.setDislikedActors(getRandomSubset(ACTOR_IDS, 1));
//        prefs.setFavoriteDirectors(getRandomSubset(DIRECTOR_IDS, 2));
//        prefs.setDislikedDirectors(getRandomSubset(DIRECTOR_IDS, 1));
//
//        prefs.setFavoriteDecades(favDecades);
//        prefs.setDislikedDecades(getRandomSubset(DECADES, 1));
//
//        userPreferencesService.savePreferences(prefs);
//        return user;
//    }
//
//    // --- Helper to create random users for stress test ---
//    private void createRandomUser() {
//        String uuid = UUID.randomUUID().toString().substring(0, 8);
//        String email = "random_" + uuid + "@example.com"; // GUARANTEED UNIQUE
//        String username = "user_" + uuid;
//
//        User user = new User();
//        user.setEmail(email);
//        user.setUsername(username);
//        user.setPassword("password");
//        user.setRole(Role.USER);
//
//        UserProfile profile = new UserProfile();
//        profile.setFirstName("Random");
//        profile.setLastName(uuid);
//        profile.setDateOfBirth(generateRandomDOB());
//        profile.setUser(user);
//        user.setUserProfile(profile);
//
//        user = userService.saveUser(user);
//
//        UserPreferences prefs = new UserPreferences();
//        prefs.setUser(user);
//        prefs.setLocation(CITIES.get(RANDOM.nextInt(CITIES.size())));
//
//        prefs.setFavoriteGenres(getRandomSubset(GENRES, 2 + RANDOM.nextInt(4)));
//        prefs.setDislikedGenres(getRandomSubset(GENRES, RANDOM.nextInt(2)));
//        prefs.setFavoriteMovies(getRandomSubset(MOVIE_IDS, 3 + RANDOM.nextInt(8)));
//        prefs.setDislikedMovies(getRandomSubset(MOVIE_IDS, 1 + RANDOM.nextInt(3)));
//        prefs.setFavoriteActors(getRandomSubset(ACTOR_IDS, 2 + RANDOM.nextInt(3)));
//        prefs.setDislikedActors(getRandomSubset(ACTOR_IDS, RANDOM.nextInt(2)));
//        prefs.setFavoriteDirectors(getRandomSubset(DIRECTOR_IDS, 2 + RANDOM.nextInt(3)));
//        prefs.setDislikedDirectors(getRandomSubset(DIRECTOR_IDS, RANDOM.nextInt(2)));
//        prefs.setFavoriteDecades(getRandomSubset(DECADES, 1 + RANDOM.nextInt(2)));
//        prefs.setDislikedDecades(getRandomSubset(DECADES, RANDOM.nextInt(2)));
//
//        userPreferencesService.savePreferences(prefs);
//    }
//
//    // --- Utilities ---
//    private <T> List<T> getRandomSubset(List<T> sourceList, int size) {
//        if (size <= 0) return new ArrayList<>();
//        List<T> copy = new ArrayList<>(sourceList);
//        Collections.shuffle(copy, RANDOM);
//        return copy.subList(0, Math.min(size, copy.size()));
//    }
//
//    private LocalDate generateRandomDOB() {
//        long minDay = LocalDate.of(1980, 1, 1).toEpochDay();
//        long maxDay = LocalDate.of(2000, 1, 1).toEpochDay();
//        long randomDay = ThreadLocalRandom.current().nextLong(minDay, maxDay);
//        return LocalDate.ofEpochDay(randomDay);
//    }
//}