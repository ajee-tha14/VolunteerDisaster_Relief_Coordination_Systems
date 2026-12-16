package com.disasterrelief.dto;

import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;

public record VolunteerProfileResponse(
        Integer id,
        Integer userId,
        String name,
        String email,
        String phone,
        String location,
        String skills,
        VolunteerAvailability availability,
        String experience,
        Integer experienceYears,
        VerificationStatus verificationStatus,
        long activeWorkload,
        int maxWorkload,
        int matchScore
) {
    public static VolunteerProfileResponse from(
            VolunteerProfile vp,
            long activeWorkload,
            int maxWorkload,
            int matchScore) {
        return new VolunteerProfileResponse(
                vp.getId(),
                vp.getUser().getId(),
                vp.getUser().getName(),
                vp.getUser().getEmail(),
                vp.getPhone(),
                vp.getLocation(),
                vp.getSkills(),
                vp.getAvailability(),
                vp.getExperience(),
                vp.getExperienceYears(),
                vp.getVerificationStatus(),
                activeWorkload,
                maxWorkload,
                matchScore
        );
    }
}
