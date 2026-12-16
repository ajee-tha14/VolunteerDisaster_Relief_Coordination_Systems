package com.disasterrelief.service;

import com.disasterrelief.dto.VolunteerProfileResponse;
import com.disasterrelief.dto.VolunteerProfileUpdateRequest;
import com.disasterrelief.dto.VolunteerVerificationRequest;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.AssignmentStatus;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.TaskAssignmentRepository;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VolunteerService {

    public static final List<AssignmentStatus> ACTIVE_ASSIGNMENT_STATUSES = List.of(
            AssignmentStatus.ASSIGNED,
            AssignmentStatus.ACCEPTED,
            AssignmentStatus.IN_PROGRESS
    );

    private final VolunteerProfileRepository volunteerProfileRepository;
    private final UserRepository userRepository;
    private final TaskAssignmentRepository taskAssignmentRepository;
    private final NotificationService notificationService;
    private final int maxActiveTasks;

    public VolunteerService(
            VolunteerProfileRepository volunteerProfileRepository,
            UserRepository userRepository,
            TaskAssignmentRepository taskAssignmentRepository,
            NotificationService notificationService,
            @Value("${app.volunteer.max-active-tasks:3}") int maxActiveTasks) {
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.userRepository = userRepository;
        this.taskAssignmentRepository = taskAssignmentRepository;
        this.notificationService = notificationService;
        this.maxActiveTasks = maxActiveTasks;
    }

    @Transactional
    public VolunteerProfileResponse getOrCreateMyProfile(Integer userId) {
        VolunteerProfile profile = volunteerProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
                    VolunteerProfile created = new VolunteerProfile();
                    created.setUser(user);
                    created.setAvailability(VolunteerAvailability.AVAILABLE);
                    created.setVerificationStatus(VerificationStatus.PENDING);
                    return volunteerProfileRepository.save(created);
                });
        return toResponse(profile, 0);
    }

    @Transactional
    public VolunteerProfileResponse updateMyProfile(Integer userId, VolunteerProfileUpdateRequest request) {
        VolunteerProfile profile = volunteerProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
                    VolunteerProfile created = new VolunteerProfile();
                    created.setUser(user);
                    return created;
                });

        profile.setPhone(request.phone().trim());
        profile.setLocation(request.location().trim());
        profile.setSkills(request.skills().trim());
        profile.setAvailability(request.availability());
        profile.setExperience(request.experience() != null ? request.experience().trim() : null);
        if (request.experienceYears() != null) {
            profile.setExperienceYears(request.experienceYears());
        }
        return toResponse(volunteerProfileRepository.save(profile), 0);
    }

    public List<VolunteerProfileResponse> listVolunteers(
            VerificationStatus verificationStatus,
            VolunteerAvailability availability,
            String skill,
            String search) {
        String skillQuery = normalize(skill);
        String searchQuery = normalize(search);

        return volunteerProfileRepository.findAll().stream()
                .filter(vp -> verificationStatus == null || vp.getVerificationStatus() == verificationStatus)
                .filter(vp -> availability == null || vp.getAvailability() == availability)
                .filter(vp -> skillQuery.isEmpty() || normalize(vp.getSkills()).contains(skillQuery))
                .filter(vp -> searchQuery.isEmpty()
                        || normalize(vp.getUser().getName()).contains(searchQuery)
                        || normalize(vp.getLocation()).contains(searchQuery)
                        || normalize(vp.getSkills()).contains(searchQuery))
                .map(vp -> toResponse(vp, 0))
                .toList();
    }

    @Transactional
    public VolunteerProfileResponse verifyVolunteer(Integer profileId, VolunteerVerificationRequest request) {
        VolunteerProfile profile = volunteerProfileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found."));
        profile.setVerificationStatus(request.verificationStatus());
        VolunteerProfile saved = volunteerProfileRepository.save(profile);

        notificationService.notifyUser(
                saved.getUser(),
                "Volunteer Verification Updated",
                "Your volunteer verification status is now " + request.verificationStatus().name() + ".",
                NotificationType.SYSTEM
        );
        return toResponse(saved, 0);
    }

    /**
     * Matches volunteers by required skill, availability, verification status, location,
     * and active workload (strictly excluding volunteers at or above maxActiveTasks).
     */
    public List<VolunteerProfileResponse> matchVolunteers(String requiredSkill, String location, boolean includeUnverified) {
        String skillNeed = normalize(requiredSkill);
        String locationNeed = normalize(location);

        return volunteerProfileRepository.findAll().stream()
                .filter(vp -> includeUnverified || vp.getVerificationStatus() == VerificationStatus.VERIFIED)
                .filter(vp -> vp.getAvailability() == VolunteerAvailability.AVAILABLE)
                .map(vp -> {
                    long active = getActiveWorkload(vp.getUser().getId());
                    int score = computeMatchScore(vp, skillNeed, locationNeed, active);
                    return toResponse(vp, active, score);
                })
                .filter(res -> res.activeWorkload() < maxActiveTasks)
                .sorted(Comparator.comparingInt(VolunteerProfileResponse::matchScore).reversed()
                        .thenComparingLong(VolunteerProfileResponse::activeWorkload)
                        .thenComparing(Comparator.comparingInt(VolunteerProfileResponse::experienceYears).reversed()))
                .toList();
    }

    public long getActiveWorkload(Integer userId) {
        return taskAssignmentRepository.countByUserIdAndStatusIn(userId, ACTIVE_ASSIGNMENT_STATUSES);
    }

    public int getMaxActiveTasks() {
        return maxActiveTasks;
    }

    private int computeMatchScore(VolunteerProfile vp, String skillNeed, String locationNeed, long activeWorkload) {
        int score = 0;
        String skills = normalize(vp.getSkills());
        String loc = normalize(vp.getLocation());

        if (!skillNeed.isEmpty()) {
            if (skills.contains(skillNeed)) {
                score += 50;
            } else {
                for (String token : skillNeed.split("[\\s,]+")) {
                    if (token.length() >= 3 && skills.contains(token)) {
                        score += 20;
                    }
                }
            }
        } else {
            score += 25;
        }

        if (!locationNeed.isEmpty() && loc.contains(locationNeed)) {
            score += 20;
        }
        if (vp.getVerificationStatus() == VerificationStatus.VERIFIED) {
            score += 15;
        }
        score += Math.max(0, (maxActiveTasks - (int) activeWorkload) * 5);
        score += Math.min(10, vp.getExperienceYears() != null ? vp.getExperienceYears() * 2 : 0);
        return score;
    }

    private VolunteerProfileResponse toResponse(VolunteerProfile vp, int matchScore) {
        return toResponse(vp, getActiveWorkload(vp.getUser().getId()), matchScore);
    }

    private VolunteerProfileResponse toResponse(VolunteerProfile vp, long activeWorkload, int matchScore) {
        return VolunteerProfileResponse.from(vp, activeWorkload, maxActiveTasks, matchScore);
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }
}
