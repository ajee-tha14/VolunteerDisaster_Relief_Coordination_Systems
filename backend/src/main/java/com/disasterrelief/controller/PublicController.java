package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.repository.DisasterRepository;
import com.disasterrelief.repository.ReliefTaskRepository;
import com.disasterrelief.repository.ResourceRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final DisasterRepository disasterRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final ReliefTaskRepository reliefTaskRepository;
    private final ResourceRepository resourceRepository;

    public PublicController(
            DisasterRepository disasterRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            ReliefTaskRepository reliefTaskRepository,
            ResourceRepository resourceRepository) {
        this.disasterRepository = disasterRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.reliefTaskRepository = reliefTaskRepository;
        this.resourceRepository = resourceRepository;
    }

    @GetMapping("/overview")
    public ApiResponse<Map<String, Long>> getPublicOverview() {
        long activeDisasters = disasterRepository.countByStatus(DisasterStatus.ACTIVE);
        long verifiedVolunteers = volunteerProfileRepository.countByVerificationStatus(VerificationStatus.VERIFIED);
        long openTasks = reliefTaskRepository.countByStatus(TaskStatus.OPEN)
                + reliefTaskRepository.countByStatus(TaskStatus.ASSIGNED)
                + reliefTaskRepository.countByStatus(TaskStatus.ACCEPTED)
                + reliefTaskRepository.countByStatus(TaskStatus.IN_PROGRESS);
        long completedTasks = reliefTaskRepository.countByStatus(TaskStatus.COMPLETED)
                + reliefTaskRepository.countByStatus(TaskStatus.VERIFIED);
        long totalResources = resourceRepository.count();

        return ApiResponse.ok("Overview metrics retrieved.", Map.of(
                "activeDisasters", activeDisasters,
                "verifiedVolunteers", verifiedVolunteers,
                "openTasks", openTasks,
                "completedTasks", completedTasks,
                "totalResources", totalResources
        ));
    }
}
