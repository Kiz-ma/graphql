package com.matchme.controller;

import com.matchme.dto.CandidateProfileDto;
import com.matchme.dto.ConnectionStatusDto;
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
    private final ConnectionStatusService connectionStatusService;

    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/me")
    public ResponseEntity<List<CandidateProfileDto>> getMatches(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(defaultValue = "10") int limit) {

        Long currentUserId = userDetails.getUserId();

        List<User> candidates = userService.findMatchCandidates(currentUserId);
        MatchUserDto currentUserDto = userService.findUserForMatching(currentUserId);

        List<MatchService.ScoredMatch> scoredMatches =
                matchService.findMatches(currentUserDto, candidates, limit);

        List<CandidateProfileDto> response = scoredMatches.stream()
                .map(match -> new CandidateProfileDto(match.getUser(), match.getScore()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/status")
    public ResponseEntity<List<ConnectionStatusDto>> getAllConnectionStatuses(
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        Long currentUserId = userDetails.getUserId();

        List<ConnectionStatusDto> statuses =
                connectionStatusService.getDetailedConnectionStatuses(currentUserId);

        return ResponseEntity.ok(statuses);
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

    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/connected")
    public ResponseEntity<List<CandidateProfileDto>> getMutualMatches(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        Long currentUserId = userDetails.getUserId();

        List<User> connectedUsers = connectionStatusService.findMutualMatches(currentUserId);

        List<CandidateProfileDto> response = connectedUsers.stream()
                .map(user -> new CandidateProfileDto(user, 0)) // Use 0 for score
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

}