package com.disasterrelief.dto;

import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "Status is required.")
        UserStatus status
) {}
