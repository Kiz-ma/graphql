package com.matchme.dto;


import com.matchme.entity.User;

import jakarta.persistence.ElementCollection;
import jakarta.persistence.FetchType;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;


@Getter
@Setter
public class CandidateProfileDto {

    private Long id; // profile id
    private String username;
    private String bio; // user bio can be empty
    private String profilePictureUrl;
    private int score;
    private Double distanceKm;// prepared for bonus, null for now
    private List<Long> favoriteMovies = new ArrayList<>();
    private List<Long> dislikedMovies = new ArrayList<>();

    public CandidateProfileDto(User user, int score) {
        this.id = user.getId();
        // safety check: handle potential null profile
        if (user.getUserProfile() != null) {
            this.bio = user.getUserProfile().getBio();
            this.username = user.getUsername();
            this.profilePictureUrl = user.getUserProfile().getProfilePictureUrl();
        } else {
            this.username = user.getUsername();
            this.bio = "";
            this.profilePictureUrl = null;
        }
        if (user.getUserPreferences() != null) {
            this.favoriteMovies = user.getUserPreferences().getFavoriteMovies();
            this.dislikedMovies = user.getUserPreferences().getDislikedMovies();
        }
        this.score = score;
    }


}
