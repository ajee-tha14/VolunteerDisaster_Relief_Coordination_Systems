package com.disasterrelief.dto;

import com.disasterrelief.entity.ResourceAllocation;
import com.disasterrelief.enums.AllocationStatus;
import java.time.LocalDateTime;

public record ResourceAllocationResponse(
        Integer id,
        Integer areaId,
        String areaName,
        Integer resourceId,
        String resourceName,
        String unit,
        String allocatedByName,
        Integer quantityRequested,
        Integer quantityAllocated,
        AllocationStatus status,
        String notes,
        LocalDateTime createdAt
) {
    public static ResourceAllocationResponse from(ResourceAllocation ra) {
        return new ResourceAllocationResponse(
                ra.getId(),
                ra.getArea().getId(),
                ra.getArea().getAreaName(),
                ra.getResource().getId(),
                ra.getResource().getName(),
                ra.getResource().getUnit(),
                ra.getAllocatedBy().getName(),
                ra.getQuantityRequested(),
                ra.getQuantityAllocated(),
                ra.getStatus(),
                ra.getNotes(),
                ra.getCreatedAt()
        );
    }
}
