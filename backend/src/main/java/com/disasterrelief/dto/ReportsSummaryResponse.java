package com.disasterrelief.dto;

import java.util.List;
import java.util.Map;

public record ReportsSummaryResponse(
        long totalUsers,
        long totalVolunteers,
        long verifiedVolunteers,
        long activeDisasters,
        long totalAffectedAreas,
        long criticalAreas,
        long totalTasks,
        long completedOrVerifiedTasks,
        long openSosAlerts,
        long lowOrDepletedResources,
        Map<String, Long> tasksByStatus,
        Map<String, Long> areasByPriority,
        List<VolunteerProfileResponse> volunteerWorkload,
        List<ResourceResponse> resourceInventory
) {}
