package com.disasterrelief.dto;

import com.disasterrelief.enums.Severity;
import jakarta.validation.constraints.NotBlank;

public record SosAlertRequest(
        Integer areaId,

        @NotBlank(message = "Location is required for an SOS alert.")
        String location,

        Severity severity,

        @NotBlank(message = "Emergency message is required.")
        String message
) {}
