package com.disasterrelief.dto;

import com.disasterrelief.enums.PriorityLevel;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record ReliefTaskRequest(
        Integer areaId,

        @NotBlank(message = "Task title is required.")
        String title,

        String description,
        String location,
        String time,

        @Min(value = 1, message = "Volunteers needed must be at least 1.")
        Integer volunteersNeeded,

        @NotBlank(message = "Required skill is required.")
        String requiredSkill,

        @NotNull(message = "Priority is required.")
        PriorityLevel priority,

        LocalDateTime dueDate
) {}
