package com.matchme.service;

import com.matchme.dto.MatchResultDto;
import com.matchme.dto.MatchUserDto;
import com.matchme.entity.Connection;
import com.matchme.entity.User;
import com.matchme.entity.UserInteraction;
import com.matchme.entity.UserPreferences;
import com.matchme.enums.InteractionType;
import com.matchme.repository.UserInteractionRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final UserInteractionRepository userInteractionRepository;
    private final UserService userService;
    private final ConnectionService connectionService;

    private User findUserById(Long userId) {
        return userService.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found with ID: " + userId));
    }

    public static class ScoredMatch {
        private final User user;
        private final int score;

        public ScoredMatch(User user, int score) {
            this.user = user;
            this.score = score;
        }

        public User getUser() {
            return user;
        }

        public int getScore() {
            return score;
        }
    }

    public List<ScoredMatch> findMatches(MatchUserDto currentUserDto, List<User> candidates, int limit) {
        Set<Long> myMovies = Optional.ofNullable(currentUserDto.favoriteMovies()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<String> myGenres = Optional.ofNullable(currentUserDto.favoriteGenres()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<String> myDecades = Optional.ofNullable(currentUserDto.favoriteDecades()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<Long> myActors = Optional.ofNullable(currentUserDto.favoriteActors()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<Long> myDirectors = Optional.ofNullable(currentUserDto.favoriteDirectors()).map(HashSet::new)
                .orElseGet(HashSet::new);

        Set<Long> myDislikedMovies = Optional.ofNullable(currentUserDto.dislikedMovies()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<String> myDislikedGenres = Optional.ofNullable(currentUserDto.dislikedGenres()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<String> myDislikedDecades = Optional.ofNullable(currentUserDto.dislikedDecades()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<Long> myDislikedActors = Optional.ofNullable(currentUserDto.dislikedActors()).map(HashSet::new)
                .orElseGet(HashSet::new);
        Set<Long> myDislikedDirectors = Optional.ofNullable(currentUserDto.dislikedDirectors()).map(HashSet::new)
                .orElseGet(HashSet::new);

        return candidates.stream()
                .filter(other -> other.getUserPreferences() != null)
                .map(other -> {
                    UserPreferences candidatePrefs = other.getUserPreferences();

                    int score = computeScore(
                            currentUserDto,
                            candidatePrefs,
                            myMovies, myGenres, myDecades, myActors, myDirectors,
                            myDislikedMovies, myDislikedGenres, myDislikedDecades,
                            myDislikedActors, myDislikedDirectors);

                    return new ScoredMatch(other, score);
                })
                .sorted((a, b) -> Integer.compare(b.score, a.score))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private int computeScore(
            MatchUserDto currentUserDto,
            UserPreferences candidatePrefs,
            Set<Long> myMovies, Set<String> myGenres, Set<String> myDecades, Set<Long> myActors, Set<Long> myDirectors,
            Set<Long> myDislikedMovies, Set<String> myDislikedGenres, Set<String> myDislikedDecades,
            Set<Long> myDislikedActors, Set<Long> myDislikedDirectors) {

        int score = 0;

        score += calculateIntersectionScore(myMovies, candidatePrefs.getFavoriteMovies(), 5);
        score += calculateIntersectionScore(myGenres, candidatePrefs.getFavoriteGenres(), 3);

        if (currentUserDto.location() != null && currentUserDto.location().equals(candidatePrefs.getLocation())) {
            score += 15;
        }

        score -= calculatePenalty(myDislikedMovies, candidatePrefs.getFavoriteMovies(), 10);
        score -= calculatePenalty(myDislikedGenres, candidatePrefs.getFavoriteGenres(), 5);

        return score;
    }

    @Transactional
    public MatchResultDto processLike(Long sourceUserId, Long targetUserId) {
        User sourceUser = findUserById(sourceUserId);
        User targetUser = findUserById(targetUserId);

        userInteractionRepository.findBySourceUserIdAndTargetUserId(sourceUserId, targetUserId)
                .ifPresent(interaction -> {
                    if (interaction.getType() == InteractionType.DECLINE) {
                        interaction.setType(InteractionType.LIKE);
                        userInteractionRepository.save(interaction);
                    }
                });

        if (!userInteractionRepository.findBySourceUserIdAndTargetUserId(sourceUserId, targetUserId).isPresent()) {
            UserInteraction likeInteraction = UserInteraction.builder()
                    .sourceUser(sourceUser)
                    .targetUser(targetUser)
                    .type(InteractionType.LIKE)
                    .build();
            userInteractionRepository.save(likeInteraction);
        }

        boolean targetLikedBack = userInteractionRepository
                .existsBySourceUserIdAndTargetUserIdAndType(
                        targetUserId,
                        sourceUserId,
                        InteractionType.LIKE);

        MatchResultDto.MatchResultDtoBuilder resultBuilder = MatchResultDto.builder()
                .targetUserId(targetUserId);

        if (targetLikedBack) {
            Connection newMatch = connectionService.createMutualMatch(sourceUser, targetUser);

            return resultBuilder
                    .isMutualMatch(true)
                    .message("It's a Match!")
                    .matchId(newMatch.getId())
                    .chatId(String.valueOf(targetUserId))
                    .build();
        } else {
            connectionService.createConnectionRequest(sourceUser, targetUser);

            return resultBuilder
                    .isMutualMatch(false)
                    .message("Like recorded.")
                    .build();
        }
    }

    @Transactional
    public MatchResultDto processDecline(Long sourceUserId, Long targetUserId) {
        User sourceUser = findUserById(sourceUserId);

        Optional<UserInteraction> existingInteraction = userInteractionRepository
                .findBySourceUserIdAndTargetUserId(sourceUserId, targetUserId);

        if (existingInteraction.isPresent()) {
            UserInteraction interaction = existingInteraction.get();
            interaction.setType(InteractionType.DECLINE);
            userInteractionRepository.save(interaction);
        } else {
            User sourceUserEntity = findUserById(sourceUserId);
            User targetUserEntity = findUserById(targetUserId);

            UserInteraction declineInteraction = UserInteraction.builder()
                    .sourceUser(sourceUserEntity)
                    .targetUser(targetUserEntity)
                    .type(InteractionType.DECLINE)
                    .build();
            userInteractionRepository.save(declineInteraction);
        }

        return MatchResultDto.builder()
                .isMutualMatch(false)
                .targetUserId(targetUserId)
                .message("Decline action recorded.")
                .build();
    }

    private <T> int calculateIntersectionScore(Set<T> set1, List<T> list2, int pointsPerMatch) {
        if (set1.isEmpty() || list2 == null || list2.isEmpty())
            return 0;
        int matches = 0;
        for (T item : list2) {
            if (set1.contains(item))
                matches++;
        }
        return matches * pointsPerMatch;
    }

    private <T> int calculatePenalty(Set<T> myDislikedSet, List<T> candidateFavoriteList, int penaltyPerMatch) {
        if (myDislikedSet.isEmpty() || candidateFavoriteList == null || candidateFavoriteList.isEmpty())
            return 0;
        int penalties = 0;
        for (T item : candidateFavoriteList) {
            if (myDislikedSet.contains(item))
                penalties++;
        }
        return penalties * penaltyPerMatch;
    }

}