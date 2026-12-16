package com.disasterrelief.dto;

import com.disasterrelief.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Name is required.")
        @Size(max = 100, message = "Name must be under 100 characters.")
        String name,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 100, message = "Email must be under 100 characters.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 6, max = 100, message = "Password must be between 6 and 100 characters.")
        String password,

        @NotNull(message = "Role is required.")
        Role role,

        String phone,
        String location,
        String skills,
        @Min(value = 0, message = "Experience years cannot be negative.")
        Integer experienceYears
) {}
