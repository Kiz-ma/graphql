package com.matchme.service;

import com.matchme.dto.MatchResultDto;
import com.matchme.dto.MatchUserDto;
import com.matchme.entity.ConnectionStatus;
import com.matchme.entity.User;
import com.matchme.entity.UserInteraction;
import com.matchme.entity.UserPreferences;
import com.matchme.enums.InteractionType;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserInteractionRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.matchme.service.ChatMessageService;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final UserInteractionRepository userInteractionRepository;
    private final UserService userService;
    private final ConnectionStatusRepository connectionStatusRepository;
    private final ConnectionStatusService connectionStatusService;
    private final ChatMessageService chatMessageService;


    // Note: If you introduce a separate Match entity later, you would inject MatchRepository here

    /**
     * Helper method to retrieve a User entity or throw a standard exception.
     */
    private User findUserById(Long userId) {
        // Assuming your UserService has a simple findById method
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
        // No setters needed as it is immutable once created.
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


    /**
     * Records a 'like' interaction and checks for a mutual match.
     * @param sourceUserId The ID of the user performing the like.
     * @param targetUserId The ID of the user being liked.
     * @return MatchResultDto containing match status and message.
     */
    @Transactional
    public MatchResultDto processLike(Long sourceUserId, Long targetUserId) {
        User sourceUser = findUserById(sourceUserId);
        User targetUser = findUserById(targetUserId);

        userInteractionRepository.findBySourceUserIdAndTargetUserId(sourceUserId, targetUserId)
                .ifPresent(interaction -> {
                    // Example rule: If user previously declined, change it to a like
                    if (interaction.getType() == InteractionType.DECLINE) {
                        interaction.setType(InteractionType.LIKE);
                        userInteractionRepository.save(interaction);
                    }
                    // If they already liked, do nothing and proceed to check for mutual match
                });

        // 3. Save the new LIKE interaction if it wasn't updated/found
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
            ConnectionStatus newMatch = connectionStatusService.createMutualMatch(sourceUser, targetUser);

            // 2. GENERATE THE CHAT ID
            // Using the same logic: chat + minID + _ + maxID
            Long minId = Math.min(sourceUserId, targetUserId);
            Long maxId = Math.max(sourceUserId, targetUserId);
            String generatedChatId = "chat" + minId + "_" + maxId;

            // 3. SEND THE SYSTEM HANDSHAKE
            // This ensures the chat appears in the sidebar immediately
            chatMessageService.sendSystemHandshake(sourceUserId, targetUserId);

            return resultBuilder
                    .isMutualMatch(true)
                    .message("It's a Match!")
                    .matchId(newMatch.getId())
                    .chatId(generatedChatId) // 4. Pass it back to the frontend
                    .build();
        } else {
            connectionStatusService.createOrUpdatePendingStatus(sourceUser, targetUser);
            return resultBuilder
                    .isMutualMatch(false)
                    .message("Like recorded.")
                    .build();
        }
    }

    /**
     * Records a 'decline' interaction.
     * @param sourceUserId The ID of the user performing the decline.
     * @param targetUserId The ID of the user being declined.
     */
    @Transactional
    public MatchResultDto processDecline(Long sourceUserId, Long targetUserId) {

        User sourceUser = findUserById(sourceUserId);
        User targetUser = findUserById(targetUserId);

        Optional<UserInteraction> existingInteraction =
                userInteractionRepository.findBySourceUserIdAndTargetUserId(sourceUserId, targetUserId);

        if (existingInteraction.isPresent()) {
            UserInteraction interaction = existingInteraction.get();
            interaction.setType(InteractionType.DECLINE);
            userInteractionRepository.save(interaction);
        } else {
            UserInteraction declineInteraction = UserInteraction.builder()
                    .sourceUser(sourceUser)
                    .targetUser(targetUser)
                    .type(InteractionType.DECLINE)
                    .build();
            userInteractionRepository.save(declineInteraction);
        }

        connectionStatusService.createOrUpdateDismissStatus(sourceUser, targetUser); // <--- ADDED CALL

        return MatchResultDto.builder()
                .isMutualMatch(false)
                .targetUserId(targetUserId)
                .message("Decline action recorded.")
                .build();
    }

    private <T> int calculateIntersectionScore(Set<T> set1, List<T> list2, int pointsPerMatch) {
        if (set1.isEmpty() || list2 == null || list2.isEmpty()) return 0;

        int matches = 0;
        for (T item : list2) {
            if (set1.contains(item)) {
                matches++;
            }
        }
        return matches * pointsPerMatch;
    }

    /** Calculates penalty if a favorite item matches a disliked item. */
    private <T> int calculatePenalty(Set<T> myDislikedSet, List<T> candidateFavoriteList, int penaltyPerMatch) {
        if (myDislikedSet.isEmpty() || candidateFavoriteList == null || candidateFavoriteList.isEmpty()) return 0;

        int penalties = 0;
        for (T item : candidateFavoriteList) {
            if (myDislikedSet.contains(item)) {
                penalties++;
            }
        }
        return penalties * penaltyPerMatch;
    }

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