package com.disasterrelief.dto;

import com.disasterrelief.entity.User;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import java.time.LocalDateTime;

public record UserResponse(
        Integer id,
        String name,
        String email,
        Role role,
        UserStatus status,
        LocalDateTime createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }
}
