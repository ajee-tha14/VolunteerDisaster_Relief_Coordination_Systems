package com.disasterrelief.service;

import com.disasterrelief.dto.ResourceRequest;
import com.disasterrelief.dto.ResourceResponse;
import com.disasterrelief.entity.Resource;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.ResourceStatus;
import com.disasterrelief.enums.Role;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.ResourceRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final NotificationService notificationService;

    public ResourceService(ResourceRepository resourceRepository, NotificationService notificationService) {
        this.resourceRepository = resourceRepository;
        this.notificationService = notificationService;
    }

    public List<ResourceResponse> list(ResourceStatus status, String category, String search) {
        String cat = normalize(category);
        String q = normalize(search);

        return resourceRepository.findAll().stream()
                .filter(r -> status == null || r.getStatus() == status)
                .filter(r -> cat.isEmpty() || normalize(r.getCategory()).contains(cat))
                .filter(r -> q.isEmpty()
                        || normalize(r.getName()).contains(q)
                        || normalize(r.getCategory()).contains(q)
                        || normalize(r.getStorageLocation()).contains(q))
                .map(ResourceResponse::from)
                .toList();
    }

    @Transactional
    public ResourceResponse create(ResourceRequest req) {
        Resource resource = new Resource();
        applyFields(resource, req);
        Resource saved = resourceRepository.save(resource);
        emitLowStockAlertIfNeeded(saved);
        return ResourceResponse.from(saved);
    }

    @Transactional
    public ResourceResponse update(Integer id, ResourceRequest req) {
        Resource resource = findEntity(id);
        applyFields(resource, req);
        Resource saved = resourceRepository.save(resource);
        emitLowStockAlertIfNeeded(saved);
        return ResourceResponse.from(saved);
    }

    @Transactional
    public void delete(Integer id) {
        Resource resource = findEntity(id);
        resourceRepository.delete(resource);
    }

    public Resource findEntity(Integer id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + id));
    }

    public void emitLowStockAlertIfNeeded(Resource resource) {
        if (resource.getStatus() == ResourceStatus.LOW_STOCK || resource.getStatus() == ResourceStatus.DEPLETED) {
            notificationService.notifyRoles(
                    List.of(Role.ADMIN, Role.RELIEF_COORDINATOR),
                    "Resource Stock Alert: " + resource.getName(),
                    resource.getName() + " at " + resource.getStorageLocation()
                            + " is " + resource.getStatus() + " (" + resource.getQuantityAvailable() + " " + resource.getUnit() + ").",
                    NotificationType.RESOURCE
            );
        }
    }

    private void applyFields(Resource resource, ResourceRequest req) {
        resource.setName(req.name().trim());
        resource.setCategory(req.category().trim());
        resource.setQuantityAvailable(req.quantityAvailable());
        resource.setUnit(req.unit().trim());
        resource.setMinimumThreshold(req.minimumThreshold());
        resource.setStorageLocation(req.storageLocation().trim());
        resource.recomputeStatus();
    }

    private String normalize(String v) {
        return v == null ? "" : v.trim().toLowerCase(Locale.ROOT);
    }
}
