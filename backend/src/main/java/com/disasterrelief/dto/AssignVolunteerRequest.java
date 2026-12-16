package com.disasterrelief.dto;

import jakarta.validation.constraints.NotNull;

public record AssignVolunteerRequest(
        @NotNull(message = "Task ID is required.")
        Integer taskId,

        @NotNull(message = "Volunteer user ID is required.")
        Integer volunteerUserId
) {}
