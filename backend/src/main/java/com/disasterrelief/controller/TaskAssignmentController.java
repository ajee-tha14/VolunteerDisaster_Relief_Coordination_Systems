package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.AssignVolunteerRequest;
import com.disasterrelief.dto.TaskAssignmentResponse;
import com.disasterrelief.dto.TaskProgressRequest;
import com.disasterrelief.security.CustomUserDetails;
import com.disasterrelief.service.TaskAssignmentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assignments")
public class TaskAssignmentController {

    private final TaskAssignmentService assignmentService;

    public TaskAssignmentController(TaskAssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<List<TaskAssignmentResponse>> listAll() {
        return ApiResponse.ok("Assignments retrieved.", assignmentService.listAll());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ApiResponse<List<TaskAssignmentResponse>> listMine(@AuthenticationPrincipal CustomUserDetails principal) {
        return ApiResponse.ok("My task assignments retrieved.", assignmentService.listMine(principal.getUserId()));
    }

    @PostMapping("/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ResponseEntity<ApiResponse<TaskAssignmentResponse>> assign(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody AssignVolunteerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Volunteer assigned to task.",
                        assignmentService.assignVolunteer(principal.getUserId(), request)));
    }

    @PostMapping("/accept/{taskId}")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<ApiResponse<TaskAssignmentResponse>> accept(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Integer taskId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Task accepted.",
                        assignmentService.acceptOpenTask(principal.getUserId(), taskId)));
    }

    @PatchMapping("/{id}/progress")
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<TaskAssignmentResponse> updateProgress(
            @PathVariable Integer id,
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody TaskProgressRequest request) {
        return ApiResponse.ok("Task progress updated.",
                assignmentService.updateProgress(id, principal.getUserId(), request));
    }
}
