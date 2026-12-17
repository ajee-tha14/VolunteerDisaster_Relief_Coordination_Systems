package com.disasterrelief;

import static org.assertj.core.api.Assertions.assertThat;

import com.disasterrelief.entity.Disaster;
import com.disasterrelief.entity.Notification;
import com.disasterrelief.entity.User;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.repository.DisasterRepository;
import com.disasterrelief.repository.NotificationRepository;
import com.disasterrelief.repository.UserRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class RepositoryTest {

    @Autowired private UserRepository userRepository;
    @Autowired private DisasterRepository disasterRepository;
    @Autowired private NotificationRepository notificationRepository;

    @Test
    void persistsAndQueriesUsersDisastersAndNotifications() {
        User u = new User();
        u.setName("Repo Test User");
        u.setEmail("repo@relief.org");
        u.setPassword("$2a$10$dummyhash");
        u.setRole(Role.VOLUNTEER);
        u.setStatus(UserStatus.ACTIVE);
        u = userRepository.save(u);

        assertThat(userRepository.existsByEmailIgnoreCase("REPO@relief.org")).isTrue();

        Disaster d = new Disaster();
        d.setName("River Flood");
        d.setDisasterType("Flood");
        d.setSeverity(Severity.HIGH);
        d.setStartDate(LocalDate.now());
        d.setLocation("Delta");
        d.setStatus(DisasterStatus.ACTIVE);
        disasterRepository.save(d);

        assertThat(disasterRepository.countByStatus(DisasterStatus.ACTIVE)).isGreaterThanOrEqualTo(1);

        Notification n = new Notification();
        n.setUser(u);
        n.setTitle("Test Alert");
        n.setMessage("Message");
        n.setType(NotificationType.SYSTEM);
        notificationRepository.save(n);

        assertThat(notificationRepository.countByUserIdAndIsReadFalse(u.getId())).isEqualTo(1);
    }
}
