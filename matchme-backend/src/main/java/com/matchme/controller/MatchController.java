package com.matchme.controller;

import com.matchme.entity.User;
import com.matchme.exception.NotFoundException;
import com.matchme.service.MatchService;
import com.matchme.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/match")
public class MatchController {

    private final UserService userService;
    private final MatchService matchService;

    public MatchController(UserService userService, MatchService matchService) {
        this.userService = userService;
        this.matchService = matchService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMatches(Principal principal) {

        if (principal == null) {
            return ResponseEntity.status(401).body("not logged in.");
        }

        User current = userService.findByEmail(principal.getName())
                .orElseThrow(() -> new NotFoundException("current user not found"));

        // get other users from repo except current user
        List<User> others = userService.findAllExcept(current.getId());

        List<MatchService.MatchResult> results =
                matchService.findMatches(current, others);

        return ResponseEntity.ok(results);
    }
}

