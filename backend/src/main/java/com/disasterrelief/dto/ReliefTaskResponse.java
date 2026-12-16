package com.disasterrelief.dto;

import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.TaskStatus;
import java.time.LocalDateTime;

public record ReliefTaskResponse(
        Integer id,
        Integer areaId,
        String areaName,
        String disasterName,
        String title,
        String description,
        String location,
        String time,
        Integer volunteersNeeded,
        String requiredSkill,
        PriorityLevel priority,
        TaskStatus status,
        LocalDateTime dueDate,
        LocalDateTime createdAt
) {
    public static ReliefTaskResponse from(ReliefTask t) {
        return new ReliefTaskResponse(
                t.getId(),
                t.getArea() != null ? t.getArea().getId() : null,
                t.getArea() != null ? t.getArea().getAreaName() : null,
                t.getArea() != null && t.getArea().getDisaster() != null ? t.getArea().getDisaster().getName() : null,
                t.getTitle(),
                t.getDescription(),
                t.getLocation() != null ? t.getLocation() : (t.getArea() != null ? t.getArea().getLocation() : null),
                t.getTime(),
                t.getVolunteersNeeded(),
                t.getRequiredSkill(),
                t.getPriority(),
                t.getStatus(),
                t.getDueDate(),
                t.getCreatedAt()
        );
    }
}
