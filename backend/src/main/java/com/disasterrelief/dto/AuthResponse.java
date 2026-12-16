package com.disasterrelief.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {}
