package com.matchme.controller;

import com.matchme.dto.LoginRequests;
import com.matchme.entity.User;
import com.matchme.security.JwtAuthenticator;
import com.matchme.security.TokenBlacklist;
import com.matchme.service.UserService;
import com.matchme.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private JwtAuthenticator jwtAuthenticator;
    @Autowired
    private TokenBlacklist tokenBlacklist;

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/login")
    public String login(@RequestBody LoginRequests request) {
        User user = userService.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())){
            throw new RuntimeException("Incorrect password");
        }
        String token = jwtUtil.generateToken(user.getEmail());
        System.out.println("GENERATED TOKEN = " + token);
        return token;


        //return jwtUtil.generateToken(user.getEmail());


    }

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request) {
        String token = jwtAuthenticator.extractToken(request);
        if (token == null) {
            return ResponseEntity.badRequest().body("Invalid token");
        }

        long expirationMillis = jwtUtil.extractExpirationMillis(token);
        tokenBlacklist.blacklist(token, expirationMillis);

        return ResponseEntity.ok("Logged out successfully");
    }
}
