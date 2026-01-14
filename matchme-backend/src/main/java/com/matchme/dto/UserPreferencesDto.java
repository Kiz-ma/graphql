package com.matchme.dto;

import com.matchme.entity.UserPreferences;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UserPreferencesDto {
    public String location;

    public List<String> favoriteGenres;
    public List<String> dislikedGenres;

    public List<Long> favoriteMovies;
    public List<Long> dislikedMovies;

    public List<String> favoriteDecades;
    public List<String> dislikedDecades;

    public List<Long> favoriteActors;
    public List<Long> dislikedActors;

    public List<Long> favoriteDirectors;
    public List<Long> dislikedDirectors;



    public UserPreferencesDto (UserPreferences p) {
        this.location = p.getLocation();
        this.favoriteGenres = p.getFavoriteGenres();
        this.dislikedGenres = p.getDislikedGenres();
        this.favoriteMovies = p.getFavoriteMovies();
        this.dislikedMovies = p.getDislikedMovies();
        this.favoriteDecades = p.getFavoriteDecades();
        this.dislikedDecades = p.getDislikedDecades();
        this.favoriteActors = p.getFavoriteActors();
        this.dislikedActors = p.getDislikedActors();
        this.favoriteDirectors = p.getFavoriteDirectors();
        this.dislikedDirectors = p.getDislikedDirectors();
    }

}
