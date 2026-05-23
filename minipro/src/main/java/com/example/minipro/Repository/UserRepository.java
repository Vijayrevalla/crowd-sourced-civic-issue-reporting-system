package com.example.minipro.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.minipro.Model.User;

public interface UserRepository extends JpaRepository<User, Long> {
 Optional<User> findByEmail(String email);


}
