package com.matchme.controller;

import com.matchme.dto.UserPreferencesDto;
import com.matchme.dto.UserPreferencesUpdateDto;
import com.matchme.entity.User;
import com.matchme.entity.UserPreferences;
import com.matchme.exception.UnauthorizedException;
import com.matchme.security.PermissionChecker;
import com.matchme.service.UserPreferencesService;
import com.matchme.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/preferences")
public class UserPreferencesController {

    @Autowired
    private UserPreferencesService userPreferencesService;

    @Autowired
    private UserService userService;

    @Autowired
    private PermissionChecker permissionChecker;

    @GetMapping("/me")
    public ResponseEntity<?> getMine(Principal principal) {
        if (principal == null)
            throw new UnauthorizedException("not logged in");

        UserPreferences prefs = userPreferencesService.getForEmail(principal.getName());
        return ResponseEntity.ok(new UserPreferencesDto(prefs));
    }

    @PatchMapping("/me")
    public ResponseEntity<?> updateMine(
            Principal principal,
            @RequestBody UserPreferencesUpdateDto dto) {

        if (principal == null)
            throw new UnauthorizedException("not logged in");

        UserPreferences  prefs = userPreferencesService.getForEmail(principal.getName());
        UserPreferences  updated = userPreferencesService.update(prefs, dto);

        return ResponseEntity.ok(new UserPreferencesDto(updated));
    }

    // admin only
    @GetMapping("/{id}")
    public ResponseEntity<?> getAdmin(
            @PathVariable Long userId,
            Principal principal) {

        Optional<User> current = userService.findByEmail(principal.getName());
        permissionChecker.requireAdmin(current);

        UserPreferences  prefs = userPreferencesService.getForUser(userId);
        return ResponseEntity.ok(new UserPreferencesDto(prefs));
    }

    // admin only
    @PatchMapping("/{id}")
    public ResponseEntity<?> updateAdmin(
            @PathVariable Long userId,
            Principal principal,
            @RequestBody UserPreferencesUpdateDto dto) {

        Optional<User> current = userService.findByEmail(principal.getName());
        permissionChecker.requireAdmin(current);

        UserPreferences  prefs = userPreferencesService.getForUser(userId);
        UserPreferences  updated = userPreferencesService.update(prefs, dto);

        return ResponseEntity.ok(new UserPreferencesDto(updated));
    }
}
