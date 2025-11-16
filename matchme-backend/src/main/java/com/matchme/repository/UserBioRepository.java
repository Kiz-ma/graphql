package com.matchme.repository;

import com.matchme.entity.UserBio;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserBioRepository extends JpaRepository<UserBio, Long> {}
