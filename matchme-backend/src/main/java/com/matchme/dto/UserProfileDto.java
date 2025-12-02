package com.matchme.dto;

import com.matchme.entity.User;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
public class UserProfileDto {
    private String firstName;
    private String lastName;
    private Date dateOfBirth;
    private String username;

    public UserProfileDto(User user) {
        this.firstName = user.getUserProfile().getFirstName();
        this.lastName = user.getUserProfile().getLastName();
        this.dateOfBirth = user.getUserProfile().getDateOfBirth();
        this.username = user.getUsername();
    }
}
