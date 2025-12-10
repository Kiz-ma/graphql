package com.matchme.service;

import com.matchme.entity.User;
import com.matchme.entity.UserPreferences;
import com.matchme.entity.UserProfile;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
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
        List<MatchResult> results = new ArrayList<>();
        UserPreferences currentProfile = currentUser.getUserPreferences();

        for (User other : otherUsers) {
            UserPreferences otherProfile = other.getUserPreferences();
            int score = computeScore(currentProfile, otherProfile);
            results.add(new MatchResult(other, score));
        }

        // optional: sort descending by score
        results.sort((r1, r2) -> Integer.compare(r2.getScore(), r1.getScore()));

        return results;
    }


    /**
     * compute the match score between two user profiles
     */
    public int computeScore(UserPreferences a, UserPreferences b) {
        if (a == null || b == null) return 0;
        int score = 0;

        // --- positive matches ---
        score += overlapCount(a.getFavoriteMovies(), b.getFavoriteMovies()) * 10;
        score += overlapCount(a.getFavoriteGenres(), b.getFavoriteGenres()) * 10;
        score += overlapCount(a.getFavoriteDecades(), b.getFavoriteDecades()) * 1;

        // --- negative effects ---
        score -= overlapCount(a.getDislikedMovies(), b.getFavoriteMovies()) * 10;
        score -= overlapCount(a.getDislikedGenres(), b.getFavoriteGenres()) * 15;

        return score;
    }

    /** helper: counts number of overlapping elements between two lists safely */
    private <T> int overlapCount(List<T> list1, List<T> list2) {
        if (list1 == null || list2 == null) return 0;
        int count = 0;
        for (T item : list1) {
            if (list2.contains(item)) count++;
        }
        return count;
    }


    // --- helper stubs ---
    private int matchFavoriteMovies(UserProfile a, UserProfile b) {
        // count how many favorite movie IDs overlap
        if (a == null || b == null) return 0;
        return 0;
    }

    private int matchFavoriteGenres(UserProfile a, UserProfile b) {
        if (a == null || b == null) return 0;
        return 0;
    }

    private int matchFavoriteMovieGenres(UserProfile a, UserProfile b) {
        if (a == null || b == null) return 0;
        return 0;
    }

    private int matchFavoriteDecades(UserProfile a, UserProfile b) {
        if (a == null || b == null) return 0;
        return 0;
    }

    private int penalizeDislikes(UserProfile a, UserProfile b) {
        if (a == null || b == null) return 0;
        // check if a dislikes something that b has in favorites, subtract points
        return 0;
    }
}

