package com.disasterrelief.service;

import com.disasterrelief.dto.RegisterRequest;
import com.disasterrelief.dto.UpdateUserRoleRequest;
import com.disasterrelief.dto.UpdateUserStatusRequest;
import com.disasterrelief.dto.UserResponse;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.exception.ConflictException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserManagementService {

    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public UserManagementService(
            UserRepository userRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserResponse> listUsers(Role role, UserStatus status, String search) {
        List<User> users;
        if (role != null && status != null) {
            users = userRepository.findByRoleAndStatus(role, status);
        } else if (role != null) {
            users = userRepository.findByRole(role);
        } else if (status != null) {
            users = userRepository.findByStatus(status);
        } else {
            users = userRepository.findAll();
        }

        String q = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        return users.stream()
                .filter(u -> q.isEmpty()
                        || u.getName().toLowerCase(Locale.ROOT).contains(q)
                        || u.getEmail().toLowerCase(Locale.ROOT).contains(q))
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse createUser(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("Email is already registered.");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setStatus(UserStatus.ACTIVE);
        User saved = userRepository.save(user);

        if (request.role() == Role.VOLUNTEER) {
            VolunteerProfile vp = new VolunteerProfile();
            vp.setUser(saved);
            vp.setPhone(request.phone());
            vp.setLocation(request.location());
            vp.setSkills(request.skills());
            vp.setAvailability(VolunteerAvailability.AVAILABLE);
            vp.setExperienceYears(request.experienceYears() != null ? request.experienceYears() : 0);
            vp.setVerificationStatus(VerificationStatus.VERIFIED);
            volunteerProfileRepository.save(vp);
        }

        return UserResponse.from(saved);
    }

    @Transactional
    public UserResponse updateStatus(Integer id, UpdateUserStatusRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setStatus(request.status());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateRole(Integer id, UpdateUserRoleRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setRole(request.role());
        User saved = userRepository.save(user);

        if (request.role() == Role.VOLUNTEER && volunteerProfileRepository.findByUserId(saved.getId()).isEmpty()) {
            VolunteerProfile vp = new VolunteerProfile();
            vp.setUser(saved);
            vp.setAvailability(VolunteerAvailability.AVAILABLE);
            vp.setVerificationStatus(VerificationStatus.PENDING);
            volunteerProfileRepository.save(vp);
        }
        return UserResponse.from(saved);
    }
}
