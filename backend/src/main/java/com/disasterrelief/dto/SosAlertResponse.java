package com.disasterrelief.dto;

import com.disasterrelief.entity.SosAlert;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.enums.SosStatus;
import java.time.LocalDateTime;

public record SosAlertResponse(
        Integer id,
        Integer volunteerId,
        String volunteerName,
        String volunteerPhone,
        Integer areaId,
        String areaName,
        String location,
        Severity severity,
        String message,
        SosStatus status,
        String resolvedByName,
        LocalDateTime createdAt,
        LocalDateTime resolvedAt
) {
    public static SosAlertResponse from(SosAlert sos) {
        return new SosAlertResponse(
                sos.getId(),
                sos.getVolunteer().getId(),
                sos.getVolunteer().getUser().getName(),
                sos.getVolunteer().getPhone(),
                sos.getArea() != null ? sos.getArea().getId() : null,
                sos.getArea() != null ? sos.getArea().getAreaName() : null,
                sos.getLocation(),
                sos.getSeverity(),
                sos.getMessage(),
                sos.getStatus(),
                sos.getResolvedBy() != null ? sos.getResolvedBy().getName() : null,
                sos.getCreatedAt(),
                sos.getResolvedAt()
        );
    }
}
