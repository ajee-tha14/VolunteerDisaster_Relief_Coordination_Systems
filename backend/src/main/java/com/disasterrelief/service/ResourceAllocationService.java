package com.disasterrelief.service;

import com.disasterrelief.dto.AllocationStatusRequest;
import com.disasterrelief.dto.ResourceAllocationRequest;
import com.disasterrelief.dto.ResourceAllocationResponse;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.Resource;
import com.disasterrelief.entity.ResourceAllocation;
import com.disasterrelief.entity.User;
import com.disasterrelief.enums.AllocationStatus;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.ResourceAllocationRepository;
import com.disasterrelief.repository.ResourceRepository;
import com.disasterrelief.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResourceAllocationService {

    private final ResourceAllocationRepository allocationRepository;
    private final AffectedAreaService areaService;
    private final ResourceService resourceService;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ResourceAllocationService(
            ResourceAllocationRepository allocationRepository,
            AffectedAreaService areaService,
            ResourceService resourceService,
            ResourceRepository resourceRepository,
            UserRepository userRepository) {
        this.allocationRepository = allocationRepository;
        this.areaService = areaService;
        this.resourceService = resourceService;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    public List<ResourceAllocationResponse> listAll(Integer areaId) {
        List<ResourceAllocation> list = areaId != null
                ? allocationRepository.findByAreaIdOrderByCreatedAtDesc(areaId)
                : allocationRepository.findAll();
        return list.stream().map(ResourceAllocationResponse::from).toList();
    }

    @Transactional
    public ResourceAllocationResponse createAllocation(Integer actorUserId, ResourceAllocationRequest req) {
        AffectedArea area = areaService.findEntity(req.areaId());
        Resource resource = resourceService.findEntity(req.resourceId());
        User actor = userRepository.findById(actorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        ResourceAllocation allocation = new ResourceAllocation();
        allocation.setArea(area);
        allocation.setResource(resource);
        allocation.setAllocatedBy(actor);
        allocation.setQuantityRequested(req.quantityRequested());
        allocation.setNotes(req.notes() != null ? req.notes().trim() : null);

        if (req.allocateImmediately()) {
            deductStock(resource, req.quantityRequested());
            allocation.setQuantityAllocated(req.quantityRequested());
            allocation.setStatus(AllocationStatus.ALLOCATED);
        } else {
            allocation.setQuantityAllocated(0);
            allocation.setStatus(AllocationStatus.REQUESTED);
        }

        return ResourceAllocationResponse.from(allocationRepository.save(allocation));
    }

    @Transactional
    public ResourceAllocationResponse updateStatus(Integer allocationId, AllocationStatusRequest req) {
        ResourceAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found."));
        AllocationStatus current = allocation.getStatus();
        AllocationStatus next = req.status();

        if (current == next) {
            return ResourceAllocationResponse.from(allocation);
        }

        Resource resource = allocation.getResource();
        if (current == AllocationStatus.REQUESTED && next == AllocationStatus.ALLOCATED) {
            deductStock(resource, allocation.getQuantityRequested());
            allocation.setQuantityAllocated(allocation.getQuantityRequested());
            allocation.setStatus(AllocationStatus.ALLOCATED);
        } else if (current == AllocationStatus.ALLOCATED && next == AllocationStatus.DELIVERED) {
            allocation.setStatus(AllocationStatus.DELIVERED);
        } else if ((current == AllocationStatus.REQUESTED || current == AllocationStatus.ALLOCATED)
                && next == AllocationStatus.CANCELLED) {
            if (current == AllocationStatus.ALLOCATED && allocation.getQuantityAllocated() > 0) {
                resource.setQuantityAvailable(resource.getQuantityAvailable() + allocation.getQuantityAllocated());
                resource.recomputeStatus();
                resourceRepository.save(resource);
                allocation.setQuantityAllocated(0);
            }
            allocation.setStatus(AllocationStatus.CANCELLED);
        } else {
            throw new BadRequestException("Invalid allocation status transition from " + current + " to " + next);
        }

        return ResourceAllocationResponse.from(allocationRepository.save(allocation));
    }

    private void deductStock(Resource resource, int amount) {
        if (resource.getQuantityAvailable() < amount) {
            throw new BadRequestException("Insufficient stock for " + resource.getName()
                    + ". Available: " + resource.getQuantityAvailable() + " " + resource.getUnit());
        }
        resource.setQuantityAvailable(resource.getQuantityAvailable() - amount);
        resource.recomputeStatus();
        Resource saved = resourceRepository.save(resource);
        resourceService.emitLowStockAlertIfNeeded(saved);
    }
}
