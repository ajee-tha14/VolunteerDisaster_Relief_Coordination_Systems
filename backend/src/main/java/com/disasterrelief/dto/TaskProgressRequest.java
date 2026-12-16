package com.disasterrelief.dto;

import com.disasterrelief.enums.AssignmentStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record TaskProgressRequest(
        @NotNull(message = "Assignment status is required.")
        AssignmentStatus status,

        @Min(0) @Max(100)
        Integer progressPercent,

        String progressNotes
) {}
