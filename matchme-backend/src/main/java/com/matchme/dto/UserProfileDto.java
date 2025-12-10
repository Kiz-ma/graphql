package com.matchme.dto;

import com.matchme.entity.UserProfile;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;


@Getter
@Setter
public class UserProfileDto {

    private Long id; // profile id
    private String firstName;
    private String lastName;
    private String bio; // user bio can be empty
    private LocalDate dateOfBirth;
    private String profilePictureUrl;


    // constructor builds the DTO from the entity
    public UserProfileDto(UserProfile profile) {
        this.id = profile.getId();
        this.firstName = profile.getFirstName();
        this.lastName = profile.getLastName();
        this.bio = profile.getBio();
        this.dateOfBirth = profile.getDateOfBirth();
        this.profilePictureUrl = profile.getProfilePictureUrl();

    }
}
