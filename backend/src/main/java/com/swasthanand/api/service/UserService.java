package com.swasthanand.api.service;

import com.swasthanand.api.model.User;
import com.swasthanand.api.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.Optional;
import java.util.List;
import java.util.ArrayList;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Optional<User> findByPhone(String phone) {
        return userRepository.findByPhone(phone);
    }

    public User registerUser(User user) {
        // Set default role if not provided
        if (user.getRole() == null) {
            user.setRole(User.Role.CUSTOMER);
        }
        
        // Ensure first address uploaded is set as default if any
        if (user.getAddresses() != null && !user.getAddresses().isEmpty()) {
            user.getAddresses().get(0).setDefault(true);
            if (user.getAddresses().get(0).getLabel() == null) {
                user.getAddresses().get(0).setLabel("Home");
            }
        }
        
        return userRepository.save(user);
    }

    public User updateUser(User user) {
        return userRepository.save(user);
    }
}
