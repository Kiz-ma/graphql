package com.matchme.controller;

import com.matchme.dto.MatchResultDto;
import com.matchme.dto.MatchUserDto;
import com.matchme.entity.User;
import com.matchme.exception.NotFoundException;
import com.matchme.repository.ConnectionStatusRepository; // NEW IMPORT
import com.matchme.repository.UserRepository; // ASSUMED REPO FOR FINDING CANDIDATES
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.MatchService;
import com.matchme.service.UserService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

// ... other imports ...

@RestController
@RequestMapping("/api/match")
@RequiredArgsConstructor
public class MatchController {

    private final UserService userService;
    private final MatchService matchService;
    private final UserRepository userRepository; // ASSUMING THIS IS INJECTED
    private final ConnectionStatusRepository connectionStatusRepository; // NEW INJECTION

    @GetMapping("/me")
    public ResponseEntity<List<MatchResultDto>> getMatches(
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

        List<MatchResultDto> response = scoredMatches.stream()
                .map(match -> new MatchResultDto(match.getUser(), match.getScore()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}