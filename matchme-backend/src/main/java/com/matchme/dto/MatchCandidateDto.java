package com.matchme.dto;

import java.util.List;

public record MatchCandidateDto(
        Long userId,
        Double distance,
        String name,
        String profilePictureUrl,
        String location,
        String bio,
        List<Long> favoriteMovies,
        List<Long> dislikedMovies) {
}
