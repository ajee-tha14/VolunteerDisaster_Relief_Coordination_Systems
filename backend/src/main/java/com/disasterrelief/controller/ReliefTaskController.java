package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.PageResponse;
import com.disasterrelief.dto.ReliefTaskRequest;
import com.disasterrelief.dto.ReliefTaskResponse;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.security.CustomUserDetails;
import com.disasterrelief.service.ReliefTaskService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class ReliefTaskController {

    private final ReliefTaskService taskService;

    public ReliefTaskController(ReliefTaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ApiResponse<List<ReliefTaskResponse>> list(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) PriorityLevel priority,
            @RequestParam(required = false) Integer areaId,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Relief tasks retrieved.", taskService.list(status, priority, areaId, skill, search));
    }

    @GetMapping("/paged")
    public ApiResponse<PageResponse<ReliefTaskResponse>> listPaged(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) PriorityLevel priority,
            @RequestParam(required = false) Integer areaId,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<ReliefTaskResponse> all = taskService.list(status, priority, areaId, skill, search);
        return ApiResponse.ok("Paged relief tasks retrieved.", PageResponse.of(all, page, size));
    }

    @GetMapping("/available")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ApiResponse<List<ReliefTaskResponse>> available(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Available tasks retrieved.",
                taskService.listAvailableForVolunteer(principal.getUserId(), search));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ResponseEntity<ApiResponse<ReliefTaskResponse>> create(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ReliefTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Relief task created.", taskService.create(principal.getUserId(), request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<ReliefTaskResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody ReliefTaskRequest request) {
        return ApiResponse.ok("Relief task updated.", taskService.update(id, request));
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<ReliefTaskResponse> verify(@PathVariable Integer id) {
        return ApiResponse.ok("Relief task verified.", taskService.verifyCompletion(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        taskService.delete(id);
        return ApiResponse.ok("Relief task deleted.", null);
    }
}
