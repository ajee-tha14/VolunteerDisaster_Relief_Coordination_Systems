package com.disasterrelief.dto;

import com.disasterrelief.entity.Notification;
import com.disasterrelief.enums.NotificationType;
import java.time.LocalDateTime;

public record NotificationResponse(
        Integer id,
        String title,
        String message,
        NotificationType type,
        Boolean isRead,
        LocalDateTime createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getType(),
                n.getIsRead(),
                n.getCreatedAt()
        );
    }
}
