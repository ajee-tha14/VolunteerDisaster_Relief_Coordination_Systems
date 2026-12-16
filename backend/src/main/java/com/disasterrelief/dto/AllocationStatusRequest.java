package com.disasterrelief.dto;

import com.disasterrelief.enums.AllocationStatus;
import jakarta.validation.constraints.NotNull;

public record AllocationStatusRequest(
        @NotNull(message = "Allocation status is required.")
        AllocationStatus status
) {}
