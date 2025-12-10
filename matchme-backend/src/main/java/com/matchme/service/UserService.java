package com.matchme.service;

import com.matchme.dto.Role;
import com.matchme.dto.UserProfileUpdateDto;
import com.matchme.dto.UserRegistrationDto;
import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import com.matchme.exception.NotFoundException;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserRepository;
import com.matchme.security.UserDetailsImpl;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;


import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ConnectionStatusRepository connectionStatusRepository;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            ConnectionStatusRepository connectionStatusRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.connectionStatusRepository = connectionStatusRepository;
    }

    public List<User> findMatchCandidates(Long currentUserId) {

        // 1. fetch all IDs that should NOT be recommended
        List<Long> excludedIds = connectionStatusRepository.findExcludedUserIds(currentUserId);

        // 2. add the current user's ID (redundant but safe)
        excludedIds.add(currentUserId);

        // 3. fetch the filtered candidates from the database
        return userRepository.findCandidatesForMatching(currentUserId, excludedIds);
    }
    @Transactional
    public User findUserForMatching(Long currentUserId) {
        return userRepository.findByIdEagerly(currentUserId)
                .orElseThrow(() -> new NotFoundException("User not found for matching."));
    }

    public User saveUser(User user) {
        String rawPassword = user.getPassword();
        String hashedPassword = passwordEncoder.encode(rawPassword);
        user.setPassword(hashedPassword);

        return userRepository.save(user);
    }

    @Transactional
    public User registerUser(UserRegistrationDto dto) {
        if (existsByEmail(dto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }

        User user = new User();
        user.setEmail(dto.getEmail());
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(Role.USER);

        UserProfile profile = new UserProfile();
        profile.setFirstName(dto.getFirstName());
        profile.setLastName(dto.getLastName());
        profile.setDateOfBirth(dto.getDateOfBirth());
        profile.setUser(user);
        user.setUserProfile(profile);

        return userRepository.save(user);
    }




    public UserProfile getOrCreateUserProfile(User user) {
        if(user.getUserProfile() == null) {
            UserProfile userProfile = new UserProfile();
            userProfile.setUser(user);
            user.setUserProfile(userProfile);
        }
        return user.getUserProfile();
    }

    @Transactional
    public List<User> findAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public UserDetails loadUserByUsername(String username){
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Username not found"));

        return new UserDetailsImpl(user);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Transactional
    public User updateUserProfile(Long id, UserProfileUpdateDto dto) {
        if (dto.getDateOfBirth() != null && dto.getDateOfBirth().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date of birth cannot be in the future");
        }
        if (dto.getUsername() != null && dto.getUsername().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username cannot be empty");
        }


        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        UserProfile profile = getOrCreateUserProfile(user);

        // --- personal info ---
        if (dto.getFirstName() != null) profile.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) profile.setLastName(dto.getLastName());
        if (dto.getDateOfBirth() != null) profile.setDateOfBirth(dto.getDateOfBirth());
        if(dto.getBio() != null) profile.setBio(dto.getBio());


        // --- account info ---
        if (dto.getUsername() != null) user.setUsername(dto.getUsername());
        if (dto.getPassword() != null) user.setPassword(passwordEncoder.encode(dto.getPassword()));

        if (dto.getEmail() != null && !dto.getEmail().equals(user.getEmail())) {
            if (existsByEmail(dto.getEmail())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is already in use");
            }
            user.setEmail(dto.getEmail());
        }


        return userRepository.save(user);
    }


    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found");
        }
        userRepository.deleteById(id);
    }

}
