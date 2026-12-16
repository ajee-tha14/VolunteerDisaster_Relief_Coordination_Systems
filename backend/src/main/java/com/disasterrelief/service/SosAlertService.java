package com.disasterrelief.service;

import com.disasterrelief.dto.SosAlertRequest;
import com.disasterrelief.dto.SosAlertResponse;
import com.disasterrelief.dto.SosStatusRequest;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.SosAlert;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.enums.SosStatus;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.SosAlertRepository;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SosAlertService {

    private final SosAlertRepository sosAlertRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final AffectedAreaService areaService;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public SosAlertService(
            SosAlertRepository sosAlertRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            AffectedAreaService areaService,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.sosAlertRepository = sosAlertRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.areaService = areaService;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public List<SosAlertResponse> listAll() {
        return sosAlertRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(SosAlertResponse::from)
                .toList();
    }

    public List<SosAlertResponse> listMine(Integer userId) {
        return sosAlertRepository.findByVolunteerUserIdOrderByCreatedAtDesc(userId).stream()
                .map(SosAlertResponse::from)
                .toList();
    }

    @Transactional
    public SosAlertResponse triggerSos(Integer volunteerUserId, SosAlertRequest req) {
        VolunteerProfile profile = volunteerProfileRepository.findByUserId(volunteerUserId)
                .orElseGet(() -> {
                    User user = userRepository.findById(volunteerUserId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
                    VolunteerProfile created = new VolunteerProfile();
                    created.setUser(user);
                    return volunteerProfileRepository.save(created);
                });

        AffectedArea area = req.areaId() != null ? areaService.findEntity(req.areaId()) : null;

        SosAlert alert = new SosAlert();
        alert.setVolunteer(profile);
        alert.setArea(area);
        alert.setLocation(req.location().trim());
        alert.setSeverity(req.severity() != null ? req.severity() : Severity.CRITICAL);
        alert.setMessage(req.message().trim());
        alert.setStatus(SosStatus.OPEN);
        SosAlert saved = sosAlertRepository.save(alert);

        notificationService.notifyRoles(
                List.of(Role.ADMIN, Role.RELIEF_COORDINATOR),
                "EMERGENCY SOS ALERT — " + saved.getLocation(),
                profile.getUser().getName() + " triggered an SOS alert at "
                        + saved.getLocation() + ": " + saved.getMessage(),
                NotificationType.SOS
        );

        return SosAlertResponse.from(saved);
    }

    @Transactional
    public SosAlertResponse updateStatus(Integer alertId, Integer resolverUserId, SosStatusRequest req) {
        SosAlert alert = sosAlertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("SOS alert not found."));
        User resolver = userRepository.findById(resolverUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Resolver user not found."));

        alert.setStatus(req.status());
        if (req.status() == SosStatus.RESOLVED) {
            alert.setResolvedBy(resolver);
            alert.setResolvedAt(LocalDateTime.now());
        } else if (req.status() == SosStatus.ACKNOWLEDGED) {
            alert.setResolvedBy(resolver);
        }
        SosAlert saved = sosAlertRepository.save(alert);

        notificationService.notifyUser(
                saved.getVolunteer().getUser(),
                "SOS Alert " + req.status().name(),
                "Your SOS alert at " + saved.getLocation() + " was marked " + req.status().name()
                        + " by " + resolver.getName() + ".",
                NotificationType.SOS
        );

        return SosAlertResponse.from(saved);
    }
}
