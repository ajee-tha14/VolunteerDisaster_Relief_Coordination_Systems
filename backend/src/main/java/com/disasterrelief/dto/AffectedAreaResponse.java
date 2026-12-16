package com.disasterrelief.dto;

import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.enums.PriorityLevel;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AffectedAreaResponse(
        Integer id,
        Integer disasterId,
        String disasterName,
        String areaName,
        String location,
        Integer populationAffected,
        Integer severityScore,
        Integer urgencyScore,
        BigDecimal priorityScore,
        PriorityLevel priorityLevel,
        String requiredSupport,
        LocalDateTime createdAt
) {
    public static AffectedAreaResponse from(AffectedArea area) {
        return new AffectedAreaResponse(
                area.getId(),
                area.getDisaster().getId(),
                area.getDisaster().getName(),
                area.getAreaName(),
                area.getLocation(),
                area.getPopulationAffected(),
                area.getSeverityScore(),
                area.getUrgencyScore(),
                area.getPriorityScore(),
                area.getPriorityLevel(),
                area.getRequiredSupport(),
                area.getCreatedAt()
        );
    }
}
