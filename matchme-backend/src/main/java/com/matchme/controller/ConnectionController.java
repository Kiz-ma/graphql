package com.matchme.controller;

import com.matchme.dto.ConnectionActionDto;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.ConnectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/connections")
@RequiredArgsConstructor
public class ConnectionController {

    private final ConnectionService connectionService;

    // --- GET /connections: returns a list of connected profile IDs ---
    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping
    public ResponseEntity<List<Long>> getConnectedUsers(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        // TODO: This requires a method in ConnectionService/Repository to fetch all CONNECTED IDs for the user.
        // For now, this is a STUB.

        // This should return the IDs of users where the status is CONNECTED and the user is either userA or userB.
        // List<Long> connectedIds = connectionService.findConnectedIds(userDetails.getUserId());
        // return ResponseEntity.ok(connectedIds);
        return ResponseEntity.ok(List.of());
    }

    // --- POST /connections: Request to connect (Swipe Right) ---
    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping
    public ResponseEntity<String> requestConnection(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody ConnectionActionDto dto) {

        connectionService.requestConnection(userDetails.getUserId(), dto.getTargetUserId());

        // Response can be a 200/201 depending on whether it resulted in PENDING or CONNECTED
        return ResponseEntity.status(HttpStatus.CREATED).body("Connection request processed.");
    }

    // --- DELETE /connections/{targetId}: Dismiss/Disconnect/Reject ---
    @CrossOrigin(origins = "http://localhost:3000")
    @DeleteMapping("/{targetId}")
    public ResponseEntity<Void> dismissConnection(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long targetId) {

        connectionService.dismissConnection(userDetails.getUserId(), targetId);

        return ResponseEntity.noContent().build();
    }
}