package com.swasthanand.api.controller;

import com.swasthanand.api.model.User;
import com.swasthanand.api.service.UserService;
import com.swasthanand.api.service.OtpService;
import com.swasthanand.api.service.SmsService;
import com.swasthanand.api.dto.OtpRequest;
import com.swasthanand.api.dto.OtpVerifyRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;

import java.util.ArrayList;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")

public class AuthController {

    private final UserService userService;
    private final OtpService otpService;
    private final SmsService smsService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserService userService, OtpService otpService, SmsService smsService, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.otpService = otpService;
        this.smsService = smsService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(@RequestBody OtpRequest request) {
        String code = otpService.generateOtp(request.getPhone());
        smsService.sendOtp(request.getPhone(), code);
        return ResponseEntity.ok(Map.of("success", true, "message", "OTP sent successfully"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody OtpVerifyRequest request) {
        boolean isValid = otpService.verifyOtp(request.getPhone(), request.getOtp());
        if (!isValid) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Invalid or expired OTP"));
        }

        Optional<User> userOptional = userService.findByPhone(request.getPhone());
        boolean isRegistered = userOptional.isPresent();
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("isRegistered", isRegistered);
        if (isRegistered) {
            response.put("user", userOptional.get());
        }
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/check-phone/{phone}")
    public ResponseEntity<?> checkPhone(@PathVariable String phone) {
        boolean isRegistered = userService.findByPhone(phone).isPresent();
        return ResponseEntity.ok(Map.of("isRegistered", isRegistered));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String phone = request.get("phone");
        String password = request.get("password");

        if (phone == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Phone and password are required"));
        }

        Optional<User> userOptional = userService.findByPhone(phone);
        if (userOptional.isPresent() && passwordEncoder.matches(password, userOptional.get().getPassword())) {
            return ResponseEntity.ok(Map.of(
                "success", true,
                "user", userOptional.get()
            ));
        } else {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Invalid phone or password"));
        }
    }
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> registrationRequest) {
        try {
            String phone = (String) registrationRequest.get("phone");
            String password = (String) registrationRequest.get("password");
            String name = (String) registrationRequest.get("name");
            String pincode = (String) registrationRequest.get("pincode");
            String state = (String) registrationRequest.get("state");
            String district = (String) registrationRequest.get("district");
            String village = (String) registrationRequest.get("village");
            String landMark = (String) registrationRequest.get("landMark");
            
            // Validate all fields
            if (phone == null || phone.isEmpty() || password == null || password.isEmpty() ||
                name == null || name.isEmpty() || 
                pincode == null || pincode.isEmpty() || state == null || state.isEmpty() || 
                district == null || district.isEmpty() || village == null || village.isEmpty() ||
                landMark == null || landMark.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "All fields including Password and Landmark are mandatory"));
            }
            
            // Check if phone already exists
            if (userService.findByPhone(phone).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Phone number already registered"));
            }
            
            User user = User.builder()
                .phone(phone)
                .password(passwordEncoder.encode(password))
                .name(name)
                .addresses(new ArrayList<>())
                .role(User.Role.CUSTOMER)
                .build();
            
            // Extract address info from request
            User.Address firstAddress = User.Address.builder()
                .pincode(pincode)
                .state(state)
                .district(district)
                .village(village)
                .landMark(landMark)
                .label("Home")
                .isDefault(true)
                .build();
            
            user.getAddresses().add(firstAddress);
            
            User registeredUser = userService.registerUser(user);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "user", registeredUser
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", "Registration failed: " + e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody User user) {
        try {
            User updatedUser = userService.updateUser(user);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "user", updatedUser
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Update failed: " + e.getMessage()));
        }
    }
}
