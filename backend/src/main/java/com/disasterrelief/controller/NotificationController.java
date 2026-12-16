package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.NotificationResponse;
import com.disasterrelief.entity.Notification;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.NotificationRepository;
import com.disasterrelief.security.CustomUserDetails;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public ApiResponse<List<NotificationResponse>> listMine(@AuthenticationPrincipal CustomUserDetails principal) {
        List<NotificationResponse> list = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(principal.getUserId())
                .stream()
                .map(NotificationResponse::from)
                .toList();
        return ApiResponse.ok("Notifications retrieved.", list);
    }

    @GetMapping("/unread-count")
    public ApiResponse<Long> unreadCount(@AuthenticationPrincipal CustomUserDetails principal) {
        return ApiResponse.ok("Unread count retrieved.",
                notificationRepository.countByUserIdAndIsReadFalse(principal.getUserId()));
    }

    @PatchMapping("/{id}/read")
    @Transactional
    public ApiResponse<NotificationResponse> markRead(
            @PathVariable Integer id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!notification.getUser().getId().equals(principal.getUserId())) {
            throw new BadRequestException("Cannot update another user's notification.");
        }
        notification.setIsRead(true);
        return ApiResponse.ok("Notification marked as read.",
                NotificationResponse.from(notificationRepository.save(notification)));
    }

    @PatchMapping("/read-all")
    @Transactional
    public ApiResponse<Integer> markAllRead(@AuthenticationPrincipal CustomUserDetails principal) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(principal.getUserId());
        int count = 0;
        for (Notification n : list) {
            if (!Boolean.TRUE.equals(n.getIsRead())) {
                n.setIsRead(true);
                count++;
            }
        }
        notificationRepository.saveAll(list);
        return ApiResponse.ok("All notifications marked as read.", count);
    }
}
