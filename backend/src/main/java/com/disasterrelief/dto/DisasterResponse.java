package com.disasterrelief.dto;

import com.disasterrelief.entity.Disaster;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.Severity;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record DisasterResponse(
        Integer id,
        String name,
        String disasterType,
        Severity severity,
        LocalDate startDate,
        String location,
        String description,
        DisasterStatus status,
        LocalDateTime createdAt
) {
    public static DisasterResponse from(Disaster d) {
        return new DisasterResponse(
                d.getId(),
                d.getName(),
                d.getDisasterType(),
                d.getSeverity(),
                d.getStartDate(),
                d.getLocation(),
                d.getDescription(),
                d.getStatus(),
                d.getCreatedAt()
        );
    }
}
