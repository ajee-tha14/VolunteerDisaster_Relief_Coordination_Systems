package com.disasterrelief.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ResourceRequest(
        @NotBlank(message = "Resource name is required.")
        String name,

        @NotBlank(message = "Category is required.")
        String category,

        @NotNull(message = "Quantity available is required.")
        @Min(value = 0, message = "Quantity cannot be negative.")
        Integer quantityAvailable,

        @NotBlank(message = "Unit is required.")
        String unit,

        @NotNull(message = "Minimum threshold is required.")
        @Min(value = 0, message = "Minimum threshold cannot be negative.")
        Integer minimumThreshold,

        @NotBlank(message = "Storage location is required.")
        String storageLocation
) {}
