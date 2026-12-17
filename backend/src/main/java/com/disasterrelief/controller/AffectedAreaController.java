package com.disasterrelief.controller;

import com.disasterrelief.dto.AffectedAreaRequest;
import com.disasterrelief.dto.AffectedAreaResponse;
import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.PageResponse;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.service.AffectedAreaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/areas")
public class AffectedAreaController {

    private final AffectedAreaService areaService;

    public AffectedAreaController(AffectedAreaService areaService) {
        this.areaService = areaService;
    }

    @GetMapping
    public ApiResponse<List<AffectedAreaResponse>> list(
            @RequestParam(required = false) Integer disasterId,
            @RequestParam(required = false) PriorityLevel priorityLevel,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Affected areas retrieved.", areaService.list(disasterId, priorityLevel, search));
    }

    @GetMapping("/paged")
    public ApiResponse<PageResponse<AffectedAreaResponse>> listPaged(
            @RequestParam(required = false) Integer disasterId,
            @RequestParam(required = false) PriorityLevel priorityLevel,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<AffectedAreaResponse> all = areaService.list(disasterId, priorityLevel, search);
        return ApiResponse.ok("Paged affected areas retrieved.", PageResponse.of(all, page, size));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ResponseEntity<ApiResponse<AffectedAreaResponse>> create(@Valid @RequestBody AffectedAreaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Affected area created.", areaService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<AffectedAreaResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody AffectedAreaRequest request) {
        return ApiResponse.ok("Affected area updated.", areaService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        areaService.delete(id);
        return ApiResponse.ok("Affected area deleted.", null);
    }
}
