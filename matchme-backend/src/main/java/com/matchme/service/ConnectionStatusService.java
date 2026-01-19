package com.matchme.service;

import com.matchme.dto.ConnectionStatusDto;
import com.matchme.entity.ConnectionStatus;
import com.matchme.entity.User;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConnectionStatusService {

    private final ConnectionStatusRepository connectionStatusRepository;
    private final UserRepository userRepository;
    private final ChatMessageService chatMessageService;

    /**
     * Retrieves all User entities that the current user has a 'CONNECTED' status with.
     */
    @Transactional
    public List<User> findMutualMatches(Long currentUserId) {

        // This method relies on the CONNECTED query you already have in the repository
        List<Long> connectedIds = connectionStatusRepository.findConnectedUserIds(currentUserId);


        // Fetch the full User entities for those IDs (you'll need a method for this, 
        // e.g., in UserRepository or via a custom query in ConnectionStatusRepository)
        // Assuming UserRepository can fetch a list of users by ID:
        return userRepository.findAllByIdsEagerly(connectedIds);

    }

    @Transactional
    public void createOrUpdateDismissStatus(User sourceUser, User targetUser) {

        // Determine A and B by ID
        User userA = (sourceUser.getId() < targetUser.getId()) ? sourceUser : targetUser;
        User userB = (sourceUser.getId() < targetUser.getId()) ? targetUser : sourceUser;

        // Determine which specific dismissal status to use (DISMISSED_BY_A or DISMISSED_BY_B)
        ConnectionStatus.Status dismissalStatus =
                (sourceUser.getId() == userA.getId())
                        ? ConnectionStatus.Status.DISMISSED_BY_A
                        : ConnectionStatus.Status.DISMISSED_BY_B;

        Optional<ConnectionStatus> existingOpt =
                connectionStatusRepository.findByUserAAndUserB(userA, userB);

        if (existingOpt.isPresent()) {
            // Update existing status to the specific dismissal type
            ConnectionStatus status = existingOpt.get();
            status.setStatus(dismissalStatus);
            status.setUpdatedAt(LocalDateTime.now());
            connectionStatusRepository.save(status);
        } else {
            // Create a new record with the specific dismissal type
            ConnectionStatus dismissStatus = ConnectionStatus.builder()
                    .userA(userA)
                    .userB(userB)
                    .status(dismissalStatus)
                    .build();
            connectionStatusRepository.save(dismissStatus);
        }
    }

    /**
     * Creates a PENDING status if none exists, or updates a previous status
     * if the user re-swipes on a previously dismissed user.
     * This is called by MatchService.processLike when a match is not mutual.
     */
    @Transactional
    public void createOrUpdatePendingStatus(User sourceUser, User targetUser) {

        // Canonicalize users (A < B ID) for consistent lookup
        User userA = (sourceUser.getId() < targetUser.getId()) ? sourceUser : targetUser;
        User userB = (sourceUser.getId() < targetUser.getId()) ? targetUser : sourceUser;

        // 1. Check for existing connection status
        Optional<ConnectionStatus> existingOpt =
                connectionStatusRepository.findByUserAAndUserB(userA, userB);

        if (existingOpt.isPresent()) {
            // 2. If a record exists, we need to update its status based on the current action (LIKE)
            ConnectionStatus status = existingOpt.get();

            // If the connection was previously dismissed, a new LIKE action
            // from the source user resets the status to PENDING.
            if (status.getStatus() == ConnectionStatus.Status.DISMISSED_BY_A ||
                    status.getStatus() == ConnectionStatus.Status.DISMISSED_BY_B ||
                    status.getStatus() == ConnectionStatus.Status.REJECTED) {

                status.setStatus(ConnectionStatus.Status.PENDING);
                status.setUpdatedAt(LocalDateTime.now());
                connectionStatusRepository.save(status);

            }
            // If it's already PENDING, we do nothing.

        } else {
            // 3. If NO record exists, create a new PENDING status
            ConnectionStatus pendingStatus = ConnectionStatus.builder()
                    .userA(userA)
                    .userB(userB)
                    .status(ConnectionStatus.Status.PENDING)
                    .build();
            connectionStatusRepository.save(pendingStatus);
        }
    }

    /**
     * Retrieves all connection statuses involving the current user, mapped to DTOs.
     */
    @Transactional
    public List<ConnectionStatusDto> getDetailedConnectionStatuses(Long currentUserId) {

        List<ConnectionStatus> connections =
                connectionStatusRepository.findAllConnectionsByUserId(currentUserId);

        // Map the results to the DTO
        return connections.stream()
                .map(cs -> {
                    // Identify the ID of the *other* user in the relationship
                    User otherUser = (cs.getUserA().getId() == currentUserId) ? cs.getUserB() : cs.getUserA();

                    return ConnectionStatusDto.builder()
                            .userId(otherUser.getId())
                            .status(cs.getStatus())
                            .connectionId(cs.getId())
                            .build();
                })
                .collect(Collectors.toList());
    }

    /**
     * Creates a new ConnectionStatus record for a mutual match.
     * This is called when the second user LIKES the first.
     * * @param user1 The first user involved in the match.
     *
     * @param user2 The second user involved in the match.
     * @return The newly created ConnectionStatus entity.
     */
    @Transactional
    public ConnectionStatus createMutualMatch(User user1, User user2) {
        User userA = (user1.getId() < user2.getId()) ? user1 : user2;
        User userB = (user1.getId() < user2.getId()) ? user2 : user1;

        Optional<ConnectionStatus> existingOpt =
                connectionStatusRepository.findByUserAAndUserB(userA, userB);

        ConnectionStatus savedStatus;

        if (existingOpt.isPresent()) {
            ConnectionStatus status = existingOpt.get();
            if (status.getStatus() == ConnectionStatus.Status.PENDING) {
                status.setStatus(ConnectionStatus.Status.CONNECTED);
                status.setUpdatedAt(LocalDateTime.now());
                savedStatus = connectionStatusRepository.save(status);
            } else {
                throw new IllegalStateException("Invalid status for match: " + status.getStatus());
            }
        } else {
            ConnectionStatus matchStatus = ConnectionStatus.builder()
                    .userA(userA)
                    .userB(userB)
                    .status(ConnectionStatus.Status.CONNECTED)
                    .build();
            savedStatus = connectionStatusRepository.save(matchStatus);
        }

        // 2. TRIGGER THE CHAT START
        chatMessageService.sendSystemHandshake(user1.getId(), user2.getId());

        return savedStatus;
    }
}