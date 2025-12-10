package com.matchme.security;

import com.matchme.entity.User;
import com.matchme.exception.ForbiddenException;
import com.matchme.exception.NotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class PermissionChecker {

    public boolean canAccessUser(User currentUser, Long targetUserId) {
        if (currentUser.isAdmin()) return true;
        return currentUser.getId() == targetUserId;
    }
    public void requireAdmin(Optional<User> currentUser) {
        if (!currentUser.isPresent()) {
            throw new NotFoundException("User not found");
        }
        if (!currentUser.get().isAdmin()) {
            throw new ForbiddenException("admin privileges required");
        }
    }
}
