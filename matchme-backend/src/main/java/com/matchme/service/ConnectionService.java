package com.matchme.service;

import com.matchme.entity.ConnectionStatus;
import com.matchme.entity.ConnectionStatus.Status;
import com.matchme.entity.User;
import com.matchme.exception.NotFoundException;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ConnectionService {

    private final ConnectionStatusRepository connectionStatusRepository;
    private final UserRepository userRepository;

    private static final String USER_NOT_FOUND = "Target user not found.";

    // --- Helper to fetch the canonicalized status ---
    private Optional<ConnectionStatus> findCanonicalStatus(User u1, User u2) {
        // Since we canonicalize users (uA < uB), we check both potential column orders
        if (u1.getId() > u2.getId()) {
            User temp = u1;
            u1 = u2;
            u2 = temp;
        }
        // Query logic to find the status between two users based on their canonical ID order
        return connectionStatusRepository.findByUserAAndUserB(u1, u2);
    }

    // --- 1. POST: Request a connection (Swipe Right) ---
    @Transactional
    public ConnectionStatus requestConnection(Long initiatorId, Long targetId) {
        User initiator = userRepository.findById(initiatorId)
                .orElseThrow(() -> new NotFoundException("Initiator not found"));
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new NotFoundException(USER_NOT_FOUND));

        Optional<ConnectionStatus> existingStatusOpt = findCanonicalStatus(initiator, target);

        if (existingStatusOpt.isPresent()) {
            ConnectionStatus status = existingStatusOpt.get();
            // If the target already sent a PENDING request to the initiator, accepting it means CONNECTED
            if (status.getStatus() == Status.PENDING && status.getUserB().getId() == initiatorId) {
                // If the initiator is the one with the higher ID and they were userB in the canonical status,
                // this is complex, but generally: if the other party is pending, this action accepts it.
                status.setStatus(Status.CONNECTED);
                status.setUpdatedAt(LocalDateTime.now());
                return connectionStatusRepository.save(status);
            }
            // If already CONNECTED or PENDING from the initiator, do nothing.
            return status;
        }

        // No status exists, create a new PENDING request
        ConnectionStatus newStatus = new ConnectionStatus();
        newStatus.canonicalizeUsers(initiator, target);
        newStatus.setStatus(Status.PENDING);
        return connectionStatusRepository.save(newStatus);
    }

    // --- 2. DELETE: Dismiss/Reject a connection or Disconnect ---
    @Transactional
    public void dismissConnection(Long initiatorId, Long targetId) {
        User initiator = userRepository.findById(initiatorId)
                .orElseThrow(() -> new NotFoundException("Initiator not found"));
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new NotFoundException(USER_NOT_FOUND));

        Optional<ConnectionStatus> statusOpt = findCanonicalStatus(initiator, target);

        if (statusOpt.isEmpty()) {
            // If no status exists, we need to create a DISMISSED record to prevent future recommendations
            ConnectionStatus dismissedStatus = new ConnectionStatus();
            dismissedStatus.canonicalizeUsers(initiator, target);
            // We use DISMISSED_BY_A/B based on the initiator's role in the canonical status
            if (dismissedStatus.getUserA().getId() == initiatorId) {
                dismissedStatus.setStatus(Status.DISMISSED_BY_A);
            } else {
                dismissedStatus.setStatus(Status.DISMISSED_BY_B);
            }
            connectionStatusRepository.save(dismissedStatus);
            return;
        }

        ConnectionStatus status = statusOpt.get();

        if (status.getStatus() == Status.CONNECTED) {
            // If already connected, disconnecting simply marks the record as dismissed by the initiator.
            // This is complex: for simplicity, we treat disconnection as a permanent dismissal.
            status.setStatus(status.getUserA().getId() == initiatorId ? Status.DISMISSED_BY_A : Status.DISMISSED_BY_B);
            status.setUpdatedAt(LocalDateTime.now());
            connectionStatusRepository.save(status);
            return;
        }

        if (status.getStatus() == Status.PENDING) {
            // If a pending request exists, mark it as REJECTED by the initiator.
            status.setStatus(Status.REJECTED);
            connectionStatusRepository.save(status);
        }
    }
}