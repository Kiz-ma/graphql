package com.matchme.service;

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

    public List<ScoredMatch> findMatches(User currentUser, List<User> candidates, int limit) {
        if (currentUser.getUserPreferences() == null) return Collections.emptyList();

        UserPreferences myPrefs = currentUser.getUserPreferences();

        // optimization: hash sets for O(1) lookups
        Set<Long> myMovies = new HashSet<>(myPrefs.getFavoriteMovies());
        Set<String> myGenres = new HashSet<>(myPrefs.getFavoriteGenres());
        Set<String> myDecades = new HashSet<>(myPrefs.getFavoriteDecades());
        Set<Long> myActors = new HashSet<>(myPrefs.getFavoriteActors());
        Set<Long> myDirectors = new HashSet<>(myPrefs.getFavoriteDirectors());

        // penalties optimization
        Set<Long> myDislikedMovies = new HashSet<>(myPrefs.getDislikedMovies());
        Set<String> myDislikedGenres = new HashSet<>(myPrefs.getDislikedGenres());
        Set<String> myDislikedDecades = new HashSet<>(myPrefs.getDislikedDecades());
        Set<Long> myDislikedActors = new HashSet<>(myPrefs.getDislikedActors());
        Set<Long> myDislikedDirectors = new HashSet<>(myPrefs.getDislikedDirectors());

        return candidates.stream()
                .filter(other -> other.getUserPreferences() != null)
                .map(other -> {
                    int score = computeScore(myPrefs, other.getUserPreferences(),
                            myMovies, myGenres, myDecades, myActors, myDirectors,
                            myDislikedMovies, myDislikedGenres, myDislikedDecades,
                            myDislikedActors, myDislikedDirectors);
                    return new ScoredMatch(other, score);
                })
                .sorted((a, b) -> Integer.compare(b.score, a.score))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private int computeScore(UserPreferences me, UserPreferences other,
                             Set<Long> myMovies, Set<String> myGenres, Set<String> myDecades,
                             Set<Long> myActors, Set<Long> myDirectors,
                             Set<Long> myBadMovies, Set<String> myBadGenres, Set<String> myBadDecades,
                             Set<Long> myBadActors, Set<Long> myBadDirectors) {
        int score = 0;

        // positive matches
        score += count(myMovies, other.getFavoriteMovies()) * 10;   // movies
        score += count(myGenres, other.getFavoriteGenres()) * 8;    // genres
        score += count(myDecades, other.getFavoriteDecades()) * 2;  // decades
        score += count(myActors, other.getFavoriteActors()) * 6;    // actors
        score += count(myDirectors, other.getFavoriteDirectors()) * 6; // directors

        // location bonus
        if (me.getLocation() != null && me.getLocation().equalsIgnoreCase(other.getLocation())) {
            score += 5;
        }

        // negative interactions (my dislikes vs their favorites)
        score -= count(myBadMovies, other.getFavoriteMovies()) * 10;
        score -= count(myBadGenres, other.getFavoriteGenres()) * 12;
        score -= count(myBadDecades, other.getFavoriteDecades()) * 2;
        score -= count(myBadActors, other.getFavoriteActors()) * 7;
        score -= count(myBadDirectors, other.getFavoriteDirectors()) * 7;

        // negative interactions (their dislikes vs my favorites)
        // note: requires on-the-fly sets or standard iteration. keeping it fast with direct check.
        score -= countReverse(other.getDislikedMovies(), myMovies) * 10;
        score -= countReverse(other.getDislikedGenres(), myGenres) * 12;
        score -= countReverse(other.getDislikedDecades(), myDecades) * 2;
        score -= countReverse(other.getDislikedActors(), myActors) * 7;
        score -= countReverse(other.getDislikedDirectors(), myDirectors) * 7;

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