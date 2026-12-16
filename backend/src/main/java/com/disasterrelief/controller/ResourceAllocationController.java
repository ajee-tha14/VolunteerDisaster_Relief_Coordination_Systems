package com.disasterrelief.controller;

import com.disasterrelief.dto.AllocationStatusRequest;
import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.ResourceAllocationRequest;
import com.disasterrelief.dto.ResourceAllocationResponse;
import com.disasterrelief.security.CustomUserDetails;
import com.disasterrelief.service.ResourceAllocationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/allocations")
@PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
public class ResourceAllocationController {

    private final ResourceAllocationService allocationService;

    public ResourceAllocationController(ResourceAllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @GetMapping
    public ApiResponse<List<ResourceAllocationResponse>> list(@RequestParam(required = false) Integer areaId) {
        return ApiResponse.ok("Resource allocations retrieved.", allocationService.listAll(areaId));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ResourceAllocationResponse>> create(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ResourceAllocationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Resource allocation created.",
                        allocationService.createAllocation(principal.getUserId(), request)));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<ResourceAllocationResponse> updateStatus(
            @PathVariable Integer id,
            @Valid @RequestBody AllocationStatusRequest request) {
        return ApiResponse.ok("Allocation status updated.", allocationService.updateStatus(id, request));
    }
}
