package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.ResourceRequest;
import com.disasterrelief.dto.ResourceResponse;
import com.disasterrelief.enums.ResourceStatus;
import com.disasterrelief.service.ResourceService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping
    public ApiResponse<List<ResourceResponse>> list(
            @RequestParam(required = false) ResourceStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Resources retrieved.", resourceService.list(status, category, search));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ResourceResponse>> create(@Valid @RequestBody ResourceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Resource added.", resourceService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ResourceResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody ResourceRequest request) {
        return ApiResponse.ok("Resource updated.", resourceService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        resourceService.delete(id);
        return ApiResponse.ok("Resource deleted.", null);
    }
}
