package com.disasterrelief.service;

import com.disasterrelief.dto.AuthResponse;
import com.disasterrelief.dto.LoginRequest;
import com.disasterrelief.dto.RegisterRequest;
import com.disasterrelief.dto.UserResponse;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.exception.ConflictException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import com.disasterrelief.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            UserRepository userRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("Email is already registered.");
        }

        if (request.role() == Role.ADMIN && userRepository.countByRole(Role.ADMIN) > 0) {
            throw new BadRequestException("Admin accounts can only be created by an existing administrator.");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setStatus(UserStatus.ACTIVE);
        User savedUser = userRepository.save(user);

        if (request.role() == Role.VOLUNTEER) {
            VolunteerProfile profile = new VolunteerProfile();
            profile.setUser(savedUser);
            profile.setPhone(trimOrNull(request.phone()));
            profile.setLocation(trimOrNull(request.location()));
            profile.setSkills(trimOrNull(request.skills()));
            profile.setAvailability(VolunteerAvailability.AVAILABLE);
            profile.setExperienceYears(request.experienceYears() != null ? request.experienceYears() : 0);
            profile.setVerificationStatus(VerificationStatus.PENDING);
            volunteerProfileRepository.save(profile);
        }

        String token = jwtService.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole().name());
        return new AuthResponse(token, UserResponse.from(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password()));

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadRequestException("This account is currently inactive.");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, UserResponse.from(user));
    }

    public UserResponse getCurrentUser(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return UserResponse.from(user);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
