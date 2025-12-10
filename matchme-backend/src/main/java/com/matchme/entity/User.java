package com.matchme.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.matchme.dto.Role;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;



@Entity
@Getter @Setter @NoArgsConstructor
@Table(name = "users")
public class User  {
   @Enumerated(EnumType.STRING)
   private Role role = Role.USER;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @Size(min = 8, message = "Password must be at least 8 characters")
    @Column(nullable = false)
    private String password;

    @Pattern(regexp = ".*\\S.*", message = "Username cannot be blank or whitespace")
    @Column(unique = true, nullable = false)
    private String username;



    @OneToOne(mappedBy = "user", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JsonManagedReference
    private UserProfile userProfile;

    // REVERT to LAZY.
    @OneToOne(mappedBy = "user", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JsonManagedReference
    private UserPreferences userPreferences;


    public boolean isAdmin() {
        return this.role == Role.ADMIN;
    }
}
