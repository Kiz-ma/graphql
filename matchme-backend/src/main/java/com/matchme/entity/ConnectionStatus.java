package com.matchme.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Table(name = "connection_status", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_a_id", "user_b_id"})
})
public class ConnectionStatus {

    public enum Status {
        PENDING, CONNECTED, DISMISSED_BY_A, DISMISSED_BY_B, REJECTED // 'DISMISSED' is the key for filtering
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The user who initiated the action (e.g., requested connection, dismissed)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_a_id", nullable = false)
    private User userA;

    // The target user
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_b_id", nullable = false)
    private User userB;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Helper to ensure A < B for deterministic lookups and constraint enforcement
    public void canonicalizeUsers(User u1, User u2) {
        if (u1.getId() < u2.getId()) {
            this.userA = u1;
            this.userB = u2;
        } else {
            this.userA = u2;
            this.userB = u1;
        }
    }
}