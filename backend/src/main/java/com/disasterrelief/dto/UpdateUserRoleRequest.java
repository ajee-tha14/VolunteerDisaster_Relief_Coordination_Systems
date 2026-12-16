package com.disasterrelief.dto;

import com.disasterrelief.enums.Role;
import jakarta.validation.constraints.NotNull;

public record UpdateUserRoleRequest(
        @NotNull(message = "Role is required.")
        Role role
) {}
