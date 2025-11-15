package com.matchme.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name  = "user_bios")
@Getter
@Setter
public class UserBio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String favoriteOfAllTime;
    private String favoriteGenres;
    private String favoriteActors;
    private String favoriteDirectors;
    private String location;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
