package com.disasterrelief.service;

import com.disasterrelief.dto.ReportsSummaryResponse;
import com.disasterrelief.enums.*;
import com.disasterrelief.repository.*;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class ReportsService {

    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final DisasterRepository disasterRepository;
    private final AffectedAreaRepository areaRepository;
    private final ReliefTaskRepository taskRepository;
    private final ResourceRepository resourceRepository;
    private final SosAlertRepository sosAlertRepository;
    private final VolunteerService volunteerService;
    private final ResourceService resourceService;

    public ReportsService(
            UserRepository userRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            DisasterRepository disasterRepository,
            AffectedAreaRepository areaRepository,
            ReliefTaskRepository taskRepository,
            ResourceRepository resourceRepository,
            SosAlertRepository sosAlertRepository,
            VolunteerService volunteerService,
            ResourceService resourceService) {
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.disasterRepository = disasterRepository;
        this.areaRepository = areaRepository;
        this.taskRepository = taskRepository;
        this.resourceRepository = resourceRepository;
        this.sosAlertRepository = sosAlertRepository;
        this.volunteerService = volunteerService;
        this.resourceService = resourceService;
    }

    public ReportsSummaryResponse getSummary() {
        Map<String, Long> tasksByStatus = new LinkedHashMap<>();
        for (TaskStatus status : TaskStatus.values()) {
            tasksByStatus.put(status.name(), taskRepository.countByStatus(status));
        }

        Map<String, Long> areasByPriority = new LinkedHashMap<>();
        for (PriorityLevel level : PriorityLevel.values()) {
            areasByPriority.put(level.name(), areaRepository.countByPriorityLevel(level));
        }

        long completedOrVerified = taskRepository.countByStatus(TaskStatus.COMPLETED)
                + taskRepository.countByStatus(TaskStatus.VERIFIED);
        long lowOrDepleted = resourceRepository.countByStatus(ResourceStatus.LOW_STOCK)
                + resourceRepository.countByStatus(ResourceStatus.DEPLETED);

        return new ReportsSummaryResponse(
                userRepository.count(),
                volunteerProfileRepository.count(),
                volunteerProfileRepository.countByVerificationStatus(VerificationStatus.VERIFIED),
                disasterRepository.countByStatus(DisasterStatus.ACTIVE),
                areaRepository.count(),
                areaRepository.countByPriorityLevel(PriorityLevel.CRITICAL),
                taskRepository.count(),
                completedOrVerified,
                sosAlertRepository.countByStatus(SosStatus.OPEN),
                lowOrDepleted,
                tasksByStatus,
                areasByPriority,
                volunteerService.listVolunteers(null, null, null, null),
                resourceService.list(null, null, null)
        );
    }
}
