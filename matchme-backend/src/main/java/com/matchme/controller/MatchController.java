package com.matchme.controller;

import com.matchme.dto.CandidateProfileDto;
import com.matchme.dto.MatchResultDto;
import com.matchme.dto.MatchUserDto;
import com.matchme.entity.User;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserRepository;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.ConnectionStatusService;
import com.matchme.service.MatchService;
import com.matchme.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;



@RestController
@RequestMapping("/api/match")
@RequiredArgsConstructor
public class MatchController {

    private final UserService userService;
    private final MatchService matchService;
    private final UserRepository userRepository; // ASSUMING THIS IS INJECTED
    private final ConnectionStatusRepository connectionStatusRepository; // NEW INJECTION
    private final ConnectionStatusService connectionStatusService;

    @GetMapping("/me")
    public ResponseEntity<List<CandidateProfileDto>> getMatches(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(defaultValue = "10") int limit) {

        // ... (authentication and current user retrieval remain the same) ...


        Long currentUserId = userDetails.getUserId(); // for brevity
        MatchUserDto currentUserDto = userService.findUserForMatching(currentUserId);

        // 1. FILTER STEP: Get all IDs to exclude (connected, dismissed, pending).
        List<Long> excludedIds = connectionStatusRepository.findExcludedUserIds(currentUserId);

        // Ensure the current user is excluded, though the repository query should handle it
        excludedIds.add(currentUserId);

        // 2. FETCH CANDIDATES: Only fetch users that are actually available to match.
        // This list is now much smaller (N - Excluded), reducing the O(N^2) impact.
        List<User> candidates = userRepository.findCandidatesForMatching(currentUserId, excludedIds);

        // 3. COMPUTE SCORES: Only calculate scores for the filtered candidates.
        List<MatchService.ScoredMatch> scoredMatches =
                matchService.findMatches(currentUserDto, candidates, limit);

        // ... (mapping to DTO and returning response remains the same) ...

        List<CandidateProfileDto> response = scoredMatches.stream()
                .map(match -> new CandidateProfileDto(match.getUser(), match.getScore()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
    @PostMapping("/like/{targetUserId}")
    public ResponseEntity<MatchResultDto> likeUser(
            // Assuming your UserDetailsImpl contains the User entity or can return the ID
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long targetUserId) {

        Long sourceUserId = userDetails.getUserId();

        // The service handles the core logic (saving the like, checking for mutual match)
        MatchResultDto result = matchService.processLike(sourceUserId, targetUserId);

        if (result.isMutualMatch()) {
            // Return 200 OK for a successful match (new resource created is optional)
            return ResponseEntity.ok(result);
        } else {
            // Return 201 Created to signify a new interaction record was created
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        }
    }

    /**
     * Endpoint for a user to DECLINE/swipe left another user.
     * Maps to POST /api/match/decline/{targetUserId}
     */
    @PostMapping("/decline/{targetUserId}")
    public ResponseEntity<MatchResultDto> declineUser(
            // <-- Change return type
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long targetUserId) {

        Long sourceUserId = userDetails.getUserId();

        MatchResultDto result = matchService.processDecline(
                sourceUserId,
                targetUserId); // <-- Capture result

        // Return 201 Created to signify a new interaction record was created/updated
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @GetMapping("/connected")
    public ResponseEntity<List<CandidateProfileDto>> getMutualMatches(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        Long currentUserId = userDetails.getUserId();

        // The service handles querying the ConnectionStatus table for 'CONNECTED' records
        List<User> connectedUsers = connectionStatusService.findMutualMatches(currentUserId);

        // Map the users to the DTO (score is irrelevant here, so use 0)
        List<CandidateProfileDto> response = connectedUsers.stream()
                .map(user -> new CandidateProfileDto(user, 0)) // Use 0 for score
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

}