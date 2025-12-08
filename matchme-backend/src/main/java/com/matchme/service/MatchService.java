package com.matchme.service;

import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatchService {

    public static class MatchResult {
        private final User user;
        private final int score;

        public MatchResult(User user, int score) {
            this.user = user;
            this.score = score;
        }

        public User getUser() { return user; }
        public int getScore() { return score; }
    }

    /**
     * compare currentUser against a list of other users and return scored matches
     */
    public List<MatchResult> findMatches(User currentUser, List<User> otherUsers) {
        // TODO: iterate over otherUsers, compute score per user
        // e.g. call computeScore(currentUser.getUserProfile(), other.getUserProfile())
        return List.of();
    }

    /**
     * compute the match score between two user profiles
     */
    public int computeScore(UserProfile a, UserProfile b) {
        int score = 0;

        // --- positive matches ---
        score += matchFavoriteMovies(a, b) * 10;
        score += matchFavoriteGenres(a, b) * 10;
        score += matchFavoriteMovieGenres(a, b) * 5;
        score += matchFavoriteDecades(a, b) * 1;

        // --- negative effects ---
        score -= penalizeDislikes(a, b);

        // TODO: add more rules if needed

        return score;
    }

    // --- helper stubs ---
    private int matchFavoriteMovies(UserProfile a, UserProfile b) {
        // count how many favorite movie IDs overlap
        return 0;
    }

    private int matchFavoriteGenres(UserProfile a, UserProfile b) {
        return 0;
    }

    private int matchFavoriteMovieGenres(UserProfile a, UserProfile b) {
        return 0;
    }

    private int matchFavoriteDecades(UserProfile a, UserProfile b) {
        return 0;
    }

    private int penalizeDislikes(UserProfile a, UserProfile b) {
        // check if a dislikes something that b has in favorites, subtract points
        return 0;
    }
}
