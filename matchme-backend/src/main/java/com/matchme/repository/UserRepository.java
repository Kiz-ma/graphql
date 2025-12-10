package com.matchme.repository;

import com.matchme.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);


    @Query("SELECT u FROM User u " +
            "LEFT JOIN FETCH u.userProfile up " +
            "LEFT JOIN FETCH u.userPreferences prefs " +
            "LEFT JOIN FETCH prefs.favoriteMovies fm " +
            "LEFT JOIN FETCH prefs.dislikedMovies dm " +
            "LEFT JOIN FETCH prefs.favoriteGenres fg " +
            "LEFT JOIN FETCH prefs.dislikedGenres dg " +
            "LEFT JOIN FETCH prefs.favoriteActors fa " +
            "LEFT JOIN FETCH prefs.dislikedActors da " +
            "LEFT JOIN FETCH prefs.favoriteDirectors fd " +
            "LEFT JOIN FETCH prefs.dislikedDirectors dd " +
            "LEFT JOIN FETCH prefs.favoriteDecades fde " +
            "LEFT JOIN FETCH prefs.dislikedDecades dde " +
            "WHERE u.id = :userId") // NOTE: Simple WHERE clause
    Optional<User> findByIdEagerly(@Param("userId") Long userId);


    @Query("SELECT DISTINCT u FROM User u " +
            "LEFT JOIN FETCH u.userProfile up " +        // Fetch the profile
            "LEFT JOIN FETCH u.userPreferences prefs " + // Fetch the preferences entity and create alias 'prefs'

            // Use the 'prefs' alias to fetch all collections
            "LEFT JOIN FETCH prefs.favoriteMovies fm " +
            "LEFT JOIN FETCH prefs.dislikedMovies dm " +
            "LEFT JOIN FETCH prefs.favoriteGenres fg " +
            "LEFT JOIN FETCH prefs.dislikedGenres dg " +
            "LEFT JOIN FETCH prefs.favoriteActors fa " +
            "LEFT JOIN FETCH prefs.dislikedActors da " +
            "LEFT JOIN FETCH prefs.favoriteDirectors fd " +
            "LEFT JOIN FETCH prefs.dislikedDirectors dd " +
            "LEFT JOIN FETCH prefs.favoriteDecades fde " +
            "LEFT JOIN FETCH prefs.dislikedDecades dde " +

            "WHERE u.id != :currentUserId AND u.id NOT IN :excludedIds")
    List<User> findCandidatesForMatching(
            @Param("currentUserId") Long currentUserId,
            @Param("excludedIds") List<Long> excludedIds);
}
