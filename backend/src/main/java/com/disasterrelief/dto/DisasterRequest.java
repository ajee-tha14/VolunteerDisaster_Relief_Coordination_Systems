package com.disasterrelief.dto;

import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.Severity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record DisasterRequest(
        @NotBlank(message = "Disaster name is required.")
        String name,

        @NotBlank(message = "Disaster type is required.")
        String disasterType,

        @NotNull(message = "Severity is required.")
        Severity severity,

        @NotNull(message = "Start date is required.")
        LocalDate startDate,

        @NotBlank(message = "Location is required.")
        String location,

        String description,
        DisasterStatus status
) {}
