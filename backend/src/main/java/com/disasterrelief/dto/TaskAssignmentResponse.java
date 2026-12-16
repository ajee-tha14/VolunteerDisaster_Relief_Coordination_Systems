package com.disasterrelief.dto;

import com.disasterrelief.entity.TaskAssignment;
import com.disasterrelief.enums.AssignmentStatus;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.TaskStatus;
import java.time.LocalDateTime;

public record TaskAssignmentResponse(
        Integer id,
        Integer taskId,
        String taskTitle,
        String taskLocation,
        String requiredSkill,
        PriorityLevel taskPriority,
        TaskStatus taskStatus,
        Integer volunteerUserId,
        String volunteerName,
        AssignmentStatus status,
        Integer progressPercent,
        String progressNotes,
        LocalDateTime assignedAt,
        LocalDateTime acceptedAt,
        LocalDateTime completedAt
) {
    public static TaskAssignmentResponse from(TaskAssignment ta) {
        return new TaskAssignmentResponse(
                ta.getId(),
                ta.getTask().getId(),
                ta.getTask().getTitle(),
                ta.getTask().getLocation() != null
                        ? ta.getTask().getLocation()
                        : (ta.getTask().getArea() != null ? ta.getTask().getArea().getLocation() : null),
                ta.getTask().getRequiredSkill(),
                ta.getTask().getPriority(),
                ta.getTask().getStatus(),
                ta.getUser().getId(),
                ta.getUser().getName(),
                ta.getStatus(),
                ta.getProgressPercent(),
                ta.getProgressNotes(),
                ta.getAssignedAt(),
                ta.getAcceptedAt(),
                ta.getCompletedAt()
        );
    }
}
