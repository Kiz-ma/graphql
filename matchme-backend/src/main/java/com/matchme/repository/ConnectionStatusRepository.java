package com.matchme.repository;

import com.matchme.entity.ConnectionStatus;
import com.matchme.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConnectionStatusRepository extends JpaRepository<ConnectionStatus, Long> {

    Optional<ConnectionStatus> findByUserAAndUserB(User userA, User userB);
    /**
     * Finds the IDs of all users that the given userId should NOT see in recommendations.
     * This includes:
     * 1. Users they are already CONNECTED with (status=CONNECTED).
     * 2. Users they have DISMISSED (status=DISMISSED_BY_A).
     * 3. Users who have DISMISSED them (status=DISMISSED_BY_B).
     * 4. Users where a PENDING request exists (status=PENDING).
     */
    @Query("SELECT CASE WHEN cs.userA.id = :userId THEN cs.userB.id ELSE cs.userA.id END " +
            "FROM ConnectionStatus cs WHERE cs.userA.id = :userId OR cs.userB.id = :userId")
    List<Long> findExcludedUserIds(@Param("userId") Long userId);

    @Query("SELECT CASE WHEN cs.userA.id = :userId THEN cs.userB.id ELSE cs.userA.id END " +
            "FROM ConnectionStatus cs WHERE (cs.userA.id = :userId OR cs.userB.id = :userId) AND cs.status = 'CONNECTED'")
    List<Long> findConnectedUserIds(@Param("userId") Long userId);
}