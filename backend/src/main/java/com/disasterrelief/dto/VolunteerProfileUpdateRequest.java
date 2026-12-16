package com.disasterrelief.dto;

import com.disasterrelief.enums.VolunteerAvailability;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VolunteerProfileUpdateRequest(
        @NotBlank(message = "Phone number is required.")
        String phone,

        @NotBlank(message = "Location is required.")
        String location,

        @NotBlank(message = "At least one skill is required.")
        String skills,

        @NotNull(message = "Availability status is required.")
        VolunteerAvailability availability,

        String experience,

        @Min(value = 0, message = "Experience years cannot be negative.")
        Integer experienceYears
) {}
