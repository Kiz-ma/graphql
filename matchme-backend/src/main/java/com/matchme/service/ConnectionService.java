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
        if (u1.getId() > u2.getId()) {
            User temp = u1;
            u1 = u2;
            u2 = temp;
        }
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
           if (status.getStatus() == Status.PENDING && status.getUserB().getId() == initiatorId) {
                status.setStatus(Status.CONNECTED);
                status.setUpdatedAt(LocalDateTime.now());
                return connectionStatusRepository.save(status);
            }
            return status;
        }

        ConnectionStatus newStatus = new ConnectionStatus();
        newStatus.canonicalizeUsers(initiator, target);
        newStatus.setStatus(Status.PENDING);
        return connectionStatusRepository.save(newStatus);
    }

   @Transactional
    public void dismissConnection(Long initiatorId, Long targetId) {
        User initiator = userRepository.findById(initiatorId)
                .orElseThrow(() -> new NotFoundException("Initiator not found"));
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new NotFoundException(USER_NOT_FOUND));

        Optional<ConnectionStatus> statusOpt = findCanonicalStatus(initiator, target);

        if (statusOpt.isEmpty()) {
            ConnectionStatus dismissedStatus = new ConnectionStatus();
            dismissedStatus.canonicalizeUsers(initiator, target);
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
            status.setStatus(status.getUserA().getId() == initiatorId ? Status.DISMISSED_BY_A : Status.DISMISSED_BY_B);
            status.setUpdatedAt(LocalDateTime.now());
            connectionStatusRepository.save(status);
            return;
        }

        if (status.getStatus() == Status.PENDING) {
            status.setStatus(Status.REJECTED);
            connectionStatusRepository.save(status);
        }
    }
}