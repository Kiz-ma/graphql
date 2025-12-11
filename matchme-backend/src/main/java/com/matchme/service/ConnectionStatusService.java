package com.matchme.service;

import com.matchme.entity.ConnectionStatus;
import com.matchme.entity.User;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ConnectionStatusService {

    private final ConnectionStatusRepository connectionStatusRepository;
    private final UserRepository userRepository;

    /**
     * Retrieves all User entities that the current user has a 'CONNECTED' status with.
     */
    public List<User> findMutualMatches(Long currentUserId) {

        // This method relies on the CONNECTED query you already have in the repository
        List<Long> connectedIds = connectionStatusRepository.findConnectedUserIds(currentUserId);


        // Fetch the full User entities for those IDs (you'll need a method for this, 
        // e.g., in UserRepository or via a custom query in ConnectionStatusRepository)
        // Assuming UserRepository can fetch a list of users by ID:
        return userRepository.findAllByIdsEagerly(connectedIds);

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

        // Best practice: Store UserA as the one with the lower ID
        // to maintain consistency and prevent duplicate records.
        User userA = (user1.getId() < user2.getId()) ? user1 : user2;
        User userB = (user1.getId() < user2.getId()) ? user2 : user1;

        // 1. Check if a connection status already exists (it shouldn't, but safety first)
        // If the ConnectionStatus was used for PENDING/DISMISSAL, we would update it here.

        // 2. Create the new ConnectionStatus entity with CONNECTED status
        ConnectionStatus matchStatus = ConnectionStatus.builder()
                .userA(userA)
                .userB(userB)
                .status(ConnectionStatus.Status.CONNECTED)
                // You might need to set a timestamp here if your entity has one
                .build();

        // 3. Save and return the record
        return connectionStatusRepository.save(matchStatus);
    }
}