package com.disasterrelief.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AffectedAreaRequest(
        @NotNull(message = "Disaster ID is required.")
        Integer disasterId,

        @NotBlank(message = "Area name is required.")
        String areaName,

        @NotBlank(message = "Location is required.")
        String location,

        @NotNull(message = "Population affected is required.")
        @Min(value = 0, message = "Population affected cannot be negative.")
        Integer populationAffected,

        @NotNull(message = "Severity score (1-10) is required.")
        @Min(1) @Max(10)
        Integer severityScore,

        @NotNull(message = "Urgency score (1-10) is required.")
        @Min(1) @Max(10)
        Integer urgencyScore,

        String requiredSupport
) {}
