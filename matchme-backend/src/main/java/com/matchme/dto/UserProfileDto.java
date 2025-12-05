package com.matchme.dto;

import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDto {

    private List<String> favoriteGenres;
    private List<String> dislikedGenres;

    private List<Long> favoriteMovies; // tmdb ids
    private List<Long> dislikedMovies;

    private List<Long> favoriteActors; // tmdb ids
    private List<Long> dislikedActors;

    private List<Long> favoriteDirectors;
    private List<Long> dislikedDirectors;

    private List<String> favoriteDecades;
    private List<String> dislikedDecades;

    private List<Long> watchlist; // tmdb ids

    public UserProfileDto(UserProfile profile) {
        this.favoriteGenres = profile.getFavoriteGenres();
        this.dislikedGenres = profile.getDislikedGenres();

        this.favoriteMovies = profile.getFavoriteMovies();
        this.dislikedMovies = profile.getDislikedMovies();

        this.favoriteActors = profile.getFavoriteActors();
        this.dislikedActors = profile.getDislikedActors();

        this.favoriteDirectors = profile.getFavoriteDirectors();
        this.dislikedDirectors = profile.getDislikedDirectors();

        this.favoriteDecades = profile.getFavoriteDecades();
        this.dislikedDecades = profile.getDislikedDecades();

        this.watchlist = profile.getWatchlist();
    }
}

