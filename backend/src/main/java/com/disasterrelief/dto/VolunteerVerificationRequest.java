package com.disasterrelief.dto;

import com.disasterrelief.enums.VerificationStatus;
import jakarta.validation.constraints.NotNull;

public record VolunteerVerificationRequest(
        @NotNull(message = "Verification status is required.")
        VerificationStatus verificationStatus
) {}
