package com.matchme.service;

import com.matchme.dto.UserPreferencesUpdateDto;
import com.matchme.entity.User;
import com.matchme.entity.UserPreferences;
import com.matchme.exception.NotFoundException;
import com.matchme.repository.UserPreferencesRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserPreferencesService {

    @Autowired
    private UserPreferencesRepository repo;

    @Autowired
    private UserService userService;

    public UserPreferences getForUser(Long userId) {
        return repo.findById(userId)
                .orElseThrow(() -> new NotFoundException("preferences not found"));
    }

    public UserPreferences getForEmail(String email) {
        User u = userService.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("user not found"));
        return u.getUserPreferences();
    }

    @Transactional
    public UserPreferences savePreferences(UserPreferences prefs) {
        return repo.save(prefs);
    }


    public UserPreferences getByUserId(Long userId) {
        return repo.findById(userId).orElse(null);
    }

    public UserPreferences update(UserPreferences prefs, UserPreferencesUpdateDto dto) {


        if (dto.favoriteGenres != null)
            prefs.setFavoriteGenres(dto.favoriteGenres);
        if(dto.dislikedGenres != null)
            prefs.setDislikedGenres(dto.dislikedGenres);

        if (dto.favoriteActors != null)
            prefs.setFavoriteActors(dto.favoriteActors);
        if(dto.dislikedActors != null)
            prefs.setDislikedActors(dto.dislikedActors);

        if (dto.favoriteDirectors != null)
            prefs.setFavoriteDirectors(dto.favoriteDirectors);
        if (dto.dislikedDirectors != null)
            prefs.setDislikedDirectors(dto.dislikedDirectors);

        if(dto.favoriteDecades != null)
            prefs.setFavoriteDecades(dto.favoriteDecades);
        if(dto.dislikedDecades != null)
            prefs.setDislikedDecades(dto.dislikedDecades);

        if (dto.location != null)
            prefs.setLocation(dto.location);

        return repo.save(prefs);
    }
}
