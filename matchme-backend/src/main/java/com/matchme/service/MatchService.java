package com.matchme.service;

import com.matchme.dto.MatchUserDto;
import com.matchme.entity.User;
import com.matchme.entity.UserPreferences;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchService {

    public static class ScoredMatch {
        private final User user;
        private final int score;

        public ScoredMatch(User user, int score) {
            this.user = user;
            this.score = score;
        }

        public User getUser() { return user; }
        public int getScore() { return score; }
    }

    public List<ScoredMatch> findMatches(MatchUserDto currentUserDto, List<User> candidates, int limit) {

        // Safely initialize Sets from the DTO. Use Optional.ofNullable for safety.
        Set<Long> myMovies = Optional.ofNullable(currentUserDto.favoriteMovies()).map(HashSet::new).orElseGet(HashSet::new);
        Set<String> myGenres = Optional.ofNullable(currentUserDto.favoriteGenres()).map(HashSet::new).orElseGet(HashSet::new);
        Set<String> myDecades = Optional.ofNullable(currentUserDto.favoriteDecades()).map(HashSet::new).orElseGet(HashSet::new);
        Set<Long> myActors = Optional.ofNullable(currentUserDto.favoriteActors()).map(HashSet::new).orElseGet(HashSet::new);
        Set<Long> myDirectors = Optional.ofNullable(currentUserDto.favoriteDirectors()).map(HashSet::new).orElseGet(HashSet::new);

        // penalties optimization
        Set<Long> myDislikedMovies = Optional.ofNullable(currentUserDto.dislikedMovies()).map(HashSet::new).orElseGet(HashSet::new);
        Set<String> myDislikedGenres = Optional.ofNullable(currentUserDto.dislikedGenres()).map(HashSet::new).orElseGet(HashSet::new);
        Set<String> myDislikedDecades = Optional.ofNullable(currentUserDto.dislikedDecades()).map(HashSet::new).orElseGet(HashSet::new);
        Set<Long> myDislikedActors = Optional.ofNullable(currentUserDto.dislikedActors()).map(HashSet::new).orElseGet(HashSet::new);
        Set<Long> myDislikedDirectors = Optional.ofNullable(currentUserDto.dislikedDirectors()).map(HashSet::new).orElseGet(HashSet::new);

        // 2. Iterate and Compute Scores
        return candidates.stream()
                // Ensure the candidate has preferences
                .filter(other -> other.getUserPreferences() != null)
                .map(other -> {
                    UserPreferences candidatePrefs = other.getUserPreferences();

                    int score = computeScore(
                            currentUserDto, // Pass DTO for my preferences
                            candidatePrefs, // Pass entity preferences for the candidate
                            myMovies, myGenres, myDecades, myActors, myDirectors,
                            myDislikedMovies, myDislikedGenres, myDislikedDecades,
                            myDislikedActors, myDislikedDirectors);

                    return new ScoredMatch(other, score);
                })
                .sorted((a, b) -> Integer.compare(b.score, a.score))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private int computeScore(MatchUserDto me, UserPreferences other,
                             Set<Long> myMovies, Set<String> myGenres, Set<String> myDecades,
                             Set<Long> myActors, Set<Long> myDirectors,
                             Set<Long> myBadMovies, Set<String> myBadGenres, Set<String> myBadDecades,
                             Set<Long> myBadActors, Set<Long> myBadDirectors) {
        int score = 0;

        // positive matches
        score += count(myMovies, other.getFavoriteMovies()) * 10;
        // ... (rest of positive matches remain the same, using the Sets) ...

        // location bonus
        if (me.location() != null && me.location().equalsIgnoreCase(other.getLocation())) { // 🛑 USING DTO ACCESSOR
            score += 5;
        }

        // ... (rest of the scoring logic remains the same) ...

        return score;
    }

    // O(M) - fast lookup in pre-hashed set
    private <T> int count(Set<T> mySet, List<T> theirList) {
        if (mySet.isEmpty() || theirList == null) return 0;
        int c = 0;
        for (T t : theirList) if (mySet.contains(t)) c++;
        return c;
    }

    // O(M) - check their dislikes against my pre-hashed favorites
    private <T> int countReverse(List<T> theirDislikes, Set<T> myFavorites) {
        if (theirDislikes == null || myFavorites.isEmpty()) return 0;
        int c = 0;
        for (T t : theirDislikes) if (myFavorites.contains(t)) c++;
        return c;
    }
}