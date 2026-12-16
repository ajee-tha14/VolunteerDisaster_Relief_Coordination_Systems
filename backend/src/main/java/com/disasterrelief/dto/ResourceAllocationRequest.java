package com.disasterrelief.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ResourceAllocationRequest(
        @NotNull(message = "Affected area ID is required.")
        Integer areaId,

        @NotNull(message = "Resource ID is required.")
        Integer resourceId,

        @NotNull(message = "Requested quantity is required.")
        @Min(value = 1, message = "Quantity requested must be at least 1.")
        Integer quantityRequested,

        boolean allocateImmediately,
        String notes
) {}
