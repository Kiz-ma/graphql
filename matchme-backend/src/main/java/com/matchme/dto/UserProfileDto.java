package com.matchme.dto;

import com.matchme.entity.UserProfile;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;


@Getter
@Setter
public class UserProfileDto {

    private Long id;
    private String firstName;
    private String lastName;
    private String bio;
    private LocalDate dateOfBirth;
    private String profilePictureUrl;
    private String location;
    private Double longitude;
    private Double latitude;


    public UserProfileDto(UserProfile profile) {
        this.id = profile.getId();
        this.firstName = profile.getFirstName();
        this.lastName = profile.getLastName();
        this.bio = profile.getBio();
        this.dateOfBirth = profile.getDateOfBirth();
        this.profilePictureUrl = profile.getProfilePictureUrl();
        this.longitude = profile.getLongitude();
        this.latitude = profile.getLatitude();
        this.location = profile.getLocation();
    }
}
