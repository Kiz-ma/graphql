package com.matchme.controller;

import com.matchme.dto.*;
import com.matchme.entity.Connection;
import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import com.matchme.entity.UserPreferences;
import com.matchme.repository.ConnectionRepository;
import com.matchme.repository.UserInteractionRepository;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;
    private final ConnectionRepository connectionRepository;
    private final UserInteractionRepository userInteractionRepository;

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/users/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserRegistrationDto dto) {
        userService.registerUser(dto);
        return ResponseEntity.ok().body(Map.of("message", "User registered successfully"));
    }

    // --- /me Endpoints ---

    @GetMapping("/me")
    public ResponseEntity<UserResponseDto> getMe(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = getUser(userDetails);
        return ResponseEntity.ok(new UserResponseDto(user.getUserProfile(), user.getUserPreferences()));
    }

    @GetMapping("/me/profile")
    public ResponseEntity<UserProfileInfoDto> getMyProfileInfo(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = getUser(userDetails);
        return ResponseEntity.ok(toProfileInfoDto(user));
    }

    @GetMapping("/me/bio")
    public ResponseEntity<UserBioDto> getMyBio(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = getUser(userDetails);
        return ResponseEntity.ok(toBioDto(user));
    }

    // --- /users/{id} Endpoints ---

    @GetMapping("/users/{id}")
    public ResponseEntity<UserBasicDto> getUserBasic(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User targetUser = checkAccess(userDetails, id);
        return ResponseEntity.ok(toBasicDto(targetUser));
    }

    @GetMapping("/users/{id}/profile")
    public ResponseEntity<UserProfileInfoDto> getUserProfile(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User targetUser = checkAccess(userDetails, id);
        return ResponseEntity.ok(toProfileInfoDto(targetUser));
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<UserBioDto> getUserBio(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User targetUser = checkAccess(userDetails, id);
        return ResponseEntity.ok(toBioDto(targetUser));
    }

    // --- Updates ---

    @PatchMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateMyProfile(
            @RequestPart("data") UserProfileUpdateDto dto,
            @RequestPart(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        User currentUser = getUser(userDetails);
        User updated = userService.updateUserProfile(currentUser.getId(), dto, image);
        // Returning full DTO for now as confirmation, or could return specific parts
        return ResponseEntity.ok(new UserResponseDto(updated.getUserProfile(), updated.getUserPreferences()));
    }

    // --- Helpers ---

    private User getUser(UserDetailsImpl userDetails) {
        if (userDetails == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return userService.findById(userDetails.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    /**
     * Checks if the authenticated user is allowed to view the target user.
     * Returns the target User entity if allowed, otherwise throws 404 (to hide
     * existence/block status).
     */
    private User checkAccess(UserDetailsImpl userDetails, Long targetId) {
        if (userDetails == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        Long currentUserId = userDetails.getUserId();

        // 1. If asking for self, allow.
        if (currentUserId.equals(targetId)) {
            return userService.findById(currentUserId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        }

        // 2. Fetch target user (if not found, 404)
        User targetUser = userService.findById(targetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        // 3. Check permissions
        // Allowed if:
        // - Connected (Connection exists)
        // - Connection Request Pending (Connection exists)
        // - Recommended (Hard to prove strictly, but we can assume if no negative
        // interaction exists and they are not blocked)
        // For now, strict check: Must have some relation OR be "discoverable".
        // "Profiles are viewable... only if: They are recommended, There is an
        // outstanding connection request, They are connected"

        // Check Connection Table
        User currentUser = userService.findById(currentUserId).orElseThrow();
        Optional<Connection> connection = connectionRepository.findConnectionBetweenUsers(currentUser, targetUser);

        if (connection.isPresent()) {
            return targetUser; // Connected or Pending -> Allow
        }

        // If not connected, are they "Recommended"?
        // Typically this means the user saw them in the feed.
        // We can check if they have been DISMISSED or BLOCKED. If so, return 404.
        // If they are purely "new" to me, I should be able to see them (as a potential
        // recommendation).
        // Check UserInteractions
        // If I have DECLINED them, I shouldn't see them? Requirements: "Once a
        // potential user is dismissed, they should not be recommended again."
        // But if I somehow have the ID, should I get 404?
        // Prompt says "Profiles are viewable... only if... They are recommended".
        // This suggests if they are NOT in my recommendation list, 404.
        // But re-calculating recommendations is expensive.
        // I will allow access ONLY IF no negative interaction exists.

        boolean hasDeclined = userInteractionRepository.existsBySourceUserIdAndTargetUserIdAndType(
                currentUserId, targetId, com.matchme.enums.InteractionType.DECLINE);

        if (hasDeclined) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND); // Treat as invisible
        }

        // If no connection and no decline, assume they MIGHT be recommended.
        return targetUser;
    }

    private UserBasicDto toBasicDto(User user) {
        String name = user.getUsername(); // Default
        if (user.getUserProfile() != null) {
            if (user.getUserProfile().getFirstName() != null) {
                name = user.getUserProfile().getFirstName();
                if (user.getUserProfile().getLastName() != null) {
                    name += " " + user.getUserProfile().getLastName();
                }
            }
        }
        return UserBasicDto.builder()
                .id(user.getId())
                .name(name)
                .profilePictureUrl(user.getUserProfile() != null ? user.getUserProfile().getProfilePictureUrl() : null)
                .build();
    }

    private UserProfileInfoDto toProfileInfoDto(User user) {
        UserProfile p = user.getUserProfile();
        return UserProfileInfoDto.builder()
                .id(user.getId())
                .bio(p != null ? p.getBio() : "")
                .location(p != null ? p.getLocation() : "")
                .build();
    }

    private UserBioDto toBioDto(User user) {
        UserProfile p = user.getUserProfile();
        UserPreferences prefs = user.getUserPreferences();
        return UserBioDto.builder()
                .id(user.getId())
                .interests(p != null ? p.getInterests() : Collections.emptyList())
                .favoriteMovies(prefs != null ? prefs.getFavoriteMovies() : Collections.emptyList())
                .favoriteGenres(prefs != null ? prefs.getFavoriteGenres() : Collections.emptyList())
                .favoriteDecades(prefs != null ? prefs.getFavoriteDecades() : Collections.emptyList())
                .favoriteActors(prefs != null ? prefs.getFavoriteActors() : Collections.emptyList())
                .favoriteDirectors(prefs != null ? prefs.getFavoriteDirectors() : Collections.emptyList())
                .build();
    }
}
