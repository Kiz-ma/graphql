package com.matchme.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
public class UserProfileUpdateDto {
    private String firstName;
    private String lastName;
    private String username;
    private String password;
    private Date dateOfBirth;
    private String email;
}
