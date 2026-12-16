package com.disasterrelief.dto;

import com.disasterrelief.enums.SosStatus;
import jakarta.validation.constraints.NotNull;

public record SosStatusRequest(
        @NotNull(message = "SOS status is required.")
        SosStatus status
) {}
