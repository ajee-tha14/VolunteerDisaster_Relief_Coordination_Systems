package com.disasterrelief.service;

import com.disasterrelief.entity.Notification;
import com.disasterrelief.entity.User;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.Role;
import com.disasterrelief.repository.NotificationRepository;
import com.disasterrelief.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Notification notifyUser(User recipient, String title, String message, NotificationType type) {
        Notification notification = new Notification();
        notification.setUser(recipient);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type != null ? type : NotificationType.SYSTEM);
        notification.setIsRead(false);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void notifyRoles(List<Role> roles, String title, String message, NotificationType type) {
        for (Role role : roles) {
            List<User> recipients = userRepository.findByRole(role);
            for (User user : recipients) {
                notifyUser(user, title, message, type);
            }
        }
    }
}
