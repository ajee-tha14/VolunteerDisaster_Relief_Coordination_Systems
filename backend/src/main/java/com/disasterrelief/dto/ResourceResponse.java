package com.disasterrelief.dto;

import com.disasterrelief.entity.Resource;
import com.disasterrelief.enums.ResourceStatus;
import java.time.LocalDateTime;

public record ResourceResponse(
        Integer id,
        String name,
        String category,
        Integer quantityAvailable,
        String unit,
        Integer minimumThreshold,
        String storageLocation,
        ResourceStatus status,
        LocalDateTime updatedAt
) {
    public static ResourceResponse from(Resource r) {
        return new ResourceResponse(
                r.getId(),
                r.getName(),
                r.getCategory(),
                r.getQuantityAvailable(),
                r.getUnit(),
                r.getMinimumThreshold(),
                r.getStorageLocation(),
                r.getStatus(),
                r.getUpdatedAt()
        );
    }
}
