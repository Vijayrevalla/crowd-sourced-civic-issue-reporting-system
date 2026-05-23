package com.example.minipro.Service;

import org.springframework.stereotype.Service;

import com.example.minipro.Model.User;
import com.example.minipro.Repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository repo;

    public AuthService(UserRepository repo) {
        this.repo = repo;
    }

    public User login(String email, String password) {
        User user = repo.findByEmail(email).orElse(null);
        if (user != null && user.getPassword().equals(password)) {
            return user;
        }
        return null;
    }

    public User register(User user) {
        user.setRole("USER");
        return repo.save(user);
    }
}
