package com.matchme.controller;

import com.matchme.dto.MatchCandidateDto;
import com.matchme.dto.MatchResultDto;
import com.matchme.dto.MatchUserDto;
import com.matchme.entity.User;
import com.matchme.security.UserDetailsImpl;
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

    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/me")
    public ResponseEntity<List<MatchCandidateDto>> getMatches(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(defaultValue = "0") int offset,
            @RequestParam(required = false) Integer maxDistance) {

        Long currentUserId = userDetails.getUserId();

        List<User> candidates = userService.findMatchCandidates(currentUserId);
        MatchUserDto currentUserDto = userService.findUserForMatching(currentUserId);

        List<MatchService.ScoredMatch> scoredMatches = matchService.findMatches(currentUserDto, candidates, limit,
                offset, maxDistance);

        List<MatchCandidateDto> response = scoredMatches.stream()
                .map(match -> new MatchCandidateDto(match.getUser().getId(), match.getDistance()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/like/{targetUserId}")
    public ResponseEntity<MatchResultDto> likeUser(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long targetUserId) {

        Long sourceUserId = userDetails.getUserId();

        MatchResultDto result = matchService.processLike(sourceUserId, targetUserId);

        if (result.isMutualMatch()) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.status(HttpStatus.CREATED).body(result);
        }
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/decline/{targetUserId}")
    public ResponseEntity<MatchResultDto> declineUser(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long targetUserId) {

        Long sourceUserId = userDetails.getUserId();

        MatchResultDto result = matchService.processDecline(
                sourceUserId,
                targetUserId);

        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }
}