package com.matchme.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Entity
@Table(name = "user_preferences")
@Getter
@Setter
public class UserPreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // free-text interest hints
    private String favoriteOfAllTime;

    // preferences stored as text? change to element collections later if needed
    private String location;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    @JsonBackReference
    private User user;

    @ElementCollection
    private List<String> favoriteGenres;

    @ElementCollection
    private List<String> dislikedGenres;

    @ElementCollection
    private List<Long> favoriteMovies;

    @ElementCollection
    private List<Long> dislikedMovies;

    @ElementCollection
    private List<Long> favoriteActors;

    @ElementCollection
    private List<Long> dislikedActors;

    @ElementCollection
    private List<Long> favoriteDirectors;

    @ElementCollection
    private List<Long> dislikedDirectors;

    @ElementCollection
    private List<String> favoriteDecades;

    @ElementCollection
    private List<String> dislikedDecades;
}
