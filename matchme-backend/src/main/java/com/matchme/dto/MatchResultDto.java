package com.matchme.dto;


import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;


@Getter
@Setter
public class MatchResultDto {

    private Long id; // profile id
    private String username;
    private String bio; // user bio can be empty
    private String profilePictureUrl;
    private int score;
    private Double distanceKm;// prepared for bonus, null for now

    public MatchResultDto(User user, int score) {
        this.id = user.getId();
        // safety check: handle potential null profile
        if (user.getUserProfile() != null) {
            this.bio = user.getUserProfile().getBio();
            this.username = user.getUsername();
            this.profilePictureUrl = user.getUserProfile().getProfilePictureUrl();

        }
        this.score = score;
    }


}
